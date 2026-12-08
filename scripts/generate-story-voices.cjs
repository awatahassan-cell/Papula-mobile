// Records the educational stories (edu-01 … edu-30) page by page with several voices and writes word timings,
// so the reader can highlight each word while the page is read.
//
//   ELEVENLABS_API_KEY=… node scripts/generate-story-voices.cjs --only=edu-01          (one story)
//   ELEVENLABS_API_KEY=… node scripts/generate-story-voices.cjs                         (all stories)
//   node scripts/generate-story-voices.cjs --dry                                        (count requests/characters only)
//
// Every segment (narrator or character) is one request to /with-timestamps. The raw answers are cached
// (STORY_VOICE_CACHE, default: the system temp folder), so a re-run only buys segments whose text, voice or
// delivery changed. Pages are joined with ffmpeg into assets/audio/stories/<story>-p<N>.mp3 and
// src/data/storyPageAudio.ts is rewritten. A page's text hash is stored, so the app ignores a recording whose
// text was edited afterwards (it falls back to the normal narration).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { build, VOICES, stories } = require('./story-cast.cjs');
const { locateWords } = require('./generate-offline-audio.cjs');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'assets/audio/stories');
const cacheDir = process.env.STORY_VOICE_CACHE || path.join(os.tmpdir(), 'papula-story-voices');
const arg = name => process.argv.find(item => item.startsWith(`--${name}=`))?.slice(name.length + 3);
const only = arg('only')?.split(',');
const GAP_SECONDS = 0.55;
const SETTINGS = { stability: 0.4, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 0.8 };
const MODEL = 'eleven_v4';

/** Same function as src/services/storyPageAudio.ts. */
const textHash = text => { let h = 5381; for (const ch of text) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };

// Calmer, slower delivery for small children.
const calm = tag => tag.replace('[cheerful, excited]', '[cheerful]').replace('[smiling, warm]', '[smiling, gentle]').replace('[curious, hushed]', '[curious, hushed, slow]').replace(']', ', slowly]');
function request(segment) {
  let tag = calm(segment.tag);
  if (/^سوپاس بۆ خوا/u.test(segment.text)) tag = '[grateful, warm, slowly]';
  if (segment.text.startsWith('میاو')) tag = '[soft, mewing, slowly]';
  const text = segment.text.replace(/[()]/g, '').replace(/([.؟!?])\s+/gu, '$1 [pause] ');
  return { voice: VOICES[segment.voice], body: { text: `${tag} ${text}`, model_id: MODEL, language_code: 'ckb', apply_text_normalization: 'off', voice_settings: SETTINGS } };
}
const cachePath = req => path.join(cacheDir, crypto.createHash('sha256').update(req.voice + JSON.stringify(req.body)).digest('hex').slice(0, 40) + '.json');

const key = process.env.ELEVENLABS_API_KEY
  || (fs.existsSync(path.join(root, '.env.local')) ? fs.readFileSync(path.join(root, '.env.local'), 'utf8').match(/^(?:ELEVENLABS_API_KEY|EXPO_PUBLIC_ELEVENLABS_API_KEY)=(.*)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, '') : '');

async function fetchSegment(req) {
  const file = cachePath(req);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!key) throw Error('No ElevenLabs key configured');
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${req.voice}/with-timestamps?output_format=mp3_44100_64`, {
        method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(req.body), signal: AbortSignal.timeout(180000),
      });
      if (response.ok) {
        const json = await response.json();
        const alignment = json.alignment || json.normalized_alignment;
        if (!json.audio_base64 || !alignment?.characters?.length) throw Error('Missing audio or alignment');
        fs.mkdirSync(cacheDir, { recursive: true });
        fs.writeFileSync(file, JSON.stringify({ audio_base64: json.audio_base64, alignment }));
        return { audio_base64: json.audio_base64, alignment };
      }
      const detail = (await response.text()).slice(0, 200);
      if ([401, 402, 403].includes(response.status) || /quota|credit/i.test(detail)) throw Object.assign(Error(`ElevenLabs ${response.status}: ${detail}`), { fatal: true });
      console.log('retry', response.status, detail);
    } catch (error) { if (error.fatal) throw error; console.log('retry', error.message); }
    await new Promise(resolve => setTimeout(resolve, 3000 * (attempt + 1)));
  }
  throw Error('Segment failed after retries');
}

const duration = file => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
const clean = text => text.replace(/️/gu, '').replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '').replace(/[«»()]/gu, '');

async function main() {
  const selected = stories.filter(story => !only || only.includes(story.id));
  const plan = selected.map(story => ({ story, pages: build(story).map(segments => segments.map(segment => ({ segment, req: request(segment) }))) }));
  const all = plan.flatMap(item => item.pages.flat());
  const missing = all.filter(item => !fs.existsSync(cachePath(item.req)));
  const characters = missing.reduce((sum, item) => sum + item.req.body.text.length, 0);
  console.log(JSON.stringify({ stories: selected.length, segments: all.length, requests: missing.length, characters }));
  if (process.argv.includes('--dry')) return;

  // Sequential per worker; three workers keep within the plan's concurrency.
  let next = 0;
  const results = new Map();
  await Promise.all([0, 1, 2].map(async () => {
    while (next < all.length) {
      const item = all[next++];
      results.set(item, await fetchSegment(item.req));
      if (next % 25 === 0) console.log(`segments ${next}/${all.length}`);
    }
  }));

  fs.mkdirSync(outDir, { recursive: true });
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'story-join-'));
  const gap = path.join(work, 'gap.mp3');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(GAP_SECONDS), '-ac', '1', '-b:a', '64k', gap]);
  const gapSeconds = duration(gap);
  const existing = fs.existsSync(path.join(root, 'src/data/storyPageAudio.ts')) ? loadExisting() : {};

  for (const { story, pages } of plan) {
    pages.forEach((items, pageIndex) => {
      const page = story.pages[pageIndex];
      const files = items.map((item, i) => { const file = path.join(work, `${story.id}-${pageIndex}-${i}.mp3`); fs.writeFileSync(file, Buffer.from(results.get(item).audio_base64, 'base64')); return file; });
      const lengths = files.map(duration);
      const inputs = files.flatMap((file, i) => i ? ['-i', gap, '-i', file] : ['-i', file]);
      const count = files.length * 2 - 1;
      const joined = path.join(outDir, `${story.id}-p${page.pageNumber}.mp3`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', `concat=n=${count}:v=0:a=1`, '-ac', '1', '-ar', '44100', '-b:a', '64k', joined]);

      // Word timings: each segment's words are located in its own alignment, then shifted to the page.
      const pageTokens = [...page.textKu.matchAll(/\S+/gu)].filter(match => clean(match[0]));
      const timings = [];
      let offset = 0;
      items.forEach((item, i) => {
        const text = item.segment.text.replace(/[()]/g, '');
        const { timings: local } = locateWords(text, results.get(item).alignment, 0);
        for (const timing of local) timings.push({ word: clean(text.slice(timing.start, timing.end)), from: offset + timing.from, to: offset + timing.to });
        offset += lengths[i] + gapSeconds;
      });
      if (timings.length !== pageTokens.length) throw Error(`${story.id} page ${page.pageNumber}: ${timings.length} timed words but ${pageTokens.length} words in the text`);
      const words = pageTokens.map((match, i) => {
        if (clean(match[0]) !== timings[i].word) throw Error(`${story.id} page ${page.pageNumber}: word ${i} is «${clean(match[0])}» in the text but «${timings[i].word}» in the recording`);
        return { start: match.index, end: match.index + match[0].length, from: +timings[i].from.toFixed(3), to: +timings[i].to.toFixed(3) };
      });
      existing[`${story.id}:${page.pageNumber}`] = { file: `${story.id}-p${page.pageNumber}.mp3`, hash: textHash(page.textKu), end: +Math.max(duration(joined), words.at(-1).to + 0.05).toFixed(3), timings: words };
    });
  }
  fs.rmSync(work, { recursive: true, force: true });
  writeModule(existing);
  console.log(JSON.stringify({ pages: Object.keys(existing).length }));
}

function loadExisting() {
  const text = fs.readFileSync(path.join(root, 'src/data/storyPageAudio.ts'), 'utf8');
  const out = {};
  for (const match of text.matchAll(/^  (".*?"): \{ source: require\('\.\.\/\.\.\/assets\/audio\/stories\/(.*?)'\), hash: "(.*?)", end: ([\d.]+), timings: (\[.*\]) \},$/gm)) {
    out[JSON.parse(match[1])] = { file: match[2], hash: match[3], end: +match[4], timings: JSON.parse(match[5]) };
  }
  return out;
}

function writeModule(records) {
  const lines = Object.keys(records).sort().map(id => { const row = records[id]; return `  ${JSON.stringify(id)}: { source: require('../../assets/audio/stories/${row.file}'), hash: ${JSON.stringify(row.hash)}, end: ${row.end}, timings: ${JSON.stringify(row.timings)} },`; });
  fs.writeFileSync(path.join(root, 'src/data/storyPageAudio.ts'), `// Generated by scripts/generate-story-voices.cjs. One recording per story page (narrator + character voices) with word timings.\nexport type StoryPageTrack = { source: number | string; hash: string; end: number; timings: { start: number; end: number; from: number; to: number }[] };\nexport const STORY_PAGE_AUDIO: Record<string, StoryPageTrack> = {\n${lines.join('\n')}\n};\n`);
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
