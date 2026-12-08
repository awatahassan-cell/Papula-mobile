const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { createLoader } = require('../scripts/story-narration-catalog.cjs');

const load = createLoader();
const { mockStories } = load(path.resolve(__dirname, '../src/data/mockStories.ts'));

test('the 30 educational stories: five pages, a question, ages 4-8, no leftover abbreviation or old garden spelling', () => {
  assert.equal(mockStories.length, 30);
  assert.equal(new Set(mockStories.map(story => story.id)).size, 30);
  for (const story of mockStories) {
    assert.equal(story.pages.length, 5, story.id);
    assert.ok(story.questionKu && story.titleKu && story.titleEn && story.coverEmoji, story.id);
    assert.ok([1, 2, 3].includes(story.level), story.id);
    for (const page of story.pages) {
      assert.ok(page.textKu.trim().length > 20, `${story.id} p${page.pageNumber}`);
      assert.equal(/\(د\.خ\)|باغ|باخی|باخێکی/.test(page.textKu + story.titleKu + story.questionKu), false, `${story.id} p${page.pageNumber}`);
    }
  }
});

test('stories with pictures have five square WebP pages, the cover is page one, and the art belongs to a real story', () => {
  const { eduStoryArt } = load(path.resolve(__dirname, '../src/data/eduStoryArt.ts'));
  const ids = new Set(mockStories.map(story => story.id));
  for (const id of Object.keys(eduStoryArt)) assert.ok(ids.has(id), `art for unknown story ${id}`);
  for (const story of mockStories) {
    const art = eduStoryArt[story.id];
    if (!art) continue;
    assert.equal(art.length, 5, story.id);
    assert.equal(story.coverImage, art[0], `${story.id}: cover is page 1`);
    story.pages.forEach((page, index) => {
      assert.equal(page.illustrationImage, art[index]);
      assert.equal(page.illustrationAspectRatio, 1);
      const bytes = fs.readFileSync(art[index]);
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', art[index]);
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', art[index]);
      assert.ok(bytes.length > 8000 && bytes.length < 400000, `${art[index]}: ${bytes.length} bytes`);
    });
  }
  assert.ok(Object.keys(eduStoryArt).length >= 10);
});

test('all letter lesson pictures have a bundled painted image', () => {
  const { mockLetters } = load(path.resolve(__dirname, '../src/data/mockLetters.ts'));
  const { rasterFor } = load(path.resolve(__dirname, '../src/art/rasterPictures.ts'));
  for (const letter of mockLetters) for (const word of letter.exampleWords) {
    const file = rasterFor(word.imageEmoji);
    assert.ok(file && fs.existsSync(file), `${word.word}: missing painted picture`);
  }
});
