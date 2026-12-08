const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const { createLoader } = require('../scripts/story-narration-catalog.cjs');
const load = createLoader();
const { STORY_THEMES, storyTheme } = load(path.resolve(__dirname, '../src/data/storyThemes.ts'));
const { mockStories } = load(path.resolve(__dirname, '../src/data/mockStories.ts'));
test('every educational story has exactly one theme and every theme has stories', () => {
  const counts = Object.fromEntries(STORY_THEMES.map(theme => [theme.id, 0]));
  for (const story of mockStories) { const theme = storyTheme(story.id); assert.ok(theme, story.id); counts[theme]++; }
  for (const theme of STORY_THEMES) assert.ok(counts[theme.id] >= 3, theme.id);
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 30);
  assert.equal(storyTheme('alfube-nwe-5'), undefined);
});
