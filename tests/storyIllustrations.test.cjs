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

test('all letter lesson pictures have a bundled painted image', () => {
  const { mockLetters } = load(path.resolve(__dirname, '../src/data/mockLetters.ts'));
  const { rasterFor } = load(path.resolve(__dirname, '../src/art/rasterPictures.ts'));
  for (const letter of mockLetters) for (const word of letter.exampleWords) {
    const file = rasterFor(word.imageEmoji);
    assert.ok(file && fs.existsSync(file), `${word.word}: missing painted picture`);
  }
});
