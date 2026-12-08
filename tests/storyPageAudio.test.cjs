const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { createLoader } = require('../scripts/story-narration-catalog.cjs');
const { mockStories } = createLoader()(path.resolve(__dirname, '../src/data/mockStories.ts'));
const root = path.resolve(__dirname, '..');
const textHash = text => { let h = 5381; for (const ch of text) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };
const source = fs.readFileSync(path.join(root, 'src/data/storyPageAudio.ts'), 'utf8');
const rows = {};
for (const match of source.matchAll(/^  (".*?"): \{ source: require\('\.\.\/\.\.\/assets\/audio\/stories\/(.*?)'\), hash: "(.*?)", end: ([\d.]+), timings: (\[.*\]) \},$/gm)) rows[JSON.parse(match[1])] = { file: match[2], hash: match[3], end: +match[4], timings: JSON.parse(match[5]) };
const clean = text => text.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '');

test('the hash in the app service is the one this test (and the generator) uses', () => {
  const service = fs.readFileSync(path.join(root, 'src/services/storyPageAudio.ts'), 'utf8');
  assert.ok(service.includes('h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0'));
  assert.ok(fs.readFileSync(path.join(root, 'scripts/generate-story-voices.cjs'), 'utf8').includes('h = ((h * 33) ^ ch.codePointAt(0)) >>> 0'));
});
test('every recorded story page matches its current text and highlights every word in order', () => {
  const recorded = Object.keys(rows);
  assert.ok(recorded.length >= 5, 'at least the first story is recorded');
  for (const id of recorded) {
    const [storyId, pageNumber] = id.split(':');
    const story = mockStories.find(item => item.id === storyId), page = story?.pages.find(item => item.pageNumber === +pageNumber);
    assert.ok(page, id);
    const row = rows[id];
    assert.equal(row.hash, textHash(page.textKu), `${id}: the text was edited after it was recorded; record the story again`);
    assert.ok(fs.existsSync(path.join(root, 'assets/audio/stories', row.file)), id);
    const words = [...page.textKu.matchAll(/\S+/gu)].filter(match => clean(match[0]));
    assert.equal(row.timings.length, words.length, id);
    let last = -1;
    row.timings.forEach((timing, i) => {
      assert.equal(timing.start, words[i].index, id);
      assert.equal(timing.end, words[i].index + words[i][0].length, id);
      assert.ok(timing.to > timing.from && timing.from >= last - 0.01, `${id} word ${i} out of order`);
      last = timing.to;
    });
    assert.ok(row.end >= last, id);
  }
});
test('stories that are recorded have all five pages recorded', () => {
  const byStory = {};
  for (const id of Object.keys(rows)) (byStory[id.split(':')[0]] ||= []).push(id);
  for (const [storyId, ids] of Object.entries(byStory)) assert.equal(ids.length, mockStories.find(item => item.id === storyId).pages.length, storyId);
});
