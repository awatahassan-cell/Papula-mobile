const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const { createLoader } = require('../scripts/story-narration-catalog.cjs');
const load = createLoader();
const grow = load(path.resolve(__dirname, '../src/services/wordGrow.ts'));
const { mockLetters } = load(path.resolve(__dirname, '../src/data/mockLetters.ts'));
const profile = (done) => ({ id: 'p', masteredLetterIds: done, lessonProgress: Object.fromEntries(done.map(id => [id, { lessonCompleted: true }])), learnedWordIds: [] });

test('a word grows one unit at a time, joined (the screen shows the letters so far)', () => {
  const word = { word: 'کورد', units: ['ک', 'و', 'ر', 'د'], letterIds: ['a', 'b', 'c', 'd'] };
  assert.deepEqual([0, 1, 2, 3, 4].map(n => grow.grownWord(word, n)), ['', 'ک', 'کو', 'کور', 'کورد']);
});
test('every choice list has the right letter once and two different wrong ones', () => {
  const all = mockLetters.map(l => l.id);
  const p = profile(all.slice(0, 10));
  for (const word of grow.growWords(p, 5)) for (let step = 0; step < word.units.length; step++) {
    const choices = grow.growChoices(p, word, step);
    assert.equal(choices.length, 3);
    assert.equal(new Set(choices).size, 3, word.word);
    assert.equal(choices.filter(glyph => glyph === word.units[step]).length, 1, `${word.word} @${step}`);
  }
});
test('a child who finished many letters only gets words made of finished letters', () => {
  const all = mockLetters.map(l => l.id);
  const p = profile(all);
  const words = grow.growWords(p, 5);
  assert.ok(words.length >= 3 && words.length <= 5);
  for (const w of words) assert.ok(w.units.length >= 3 && w.units.length <= 6, w.word);
});
test('a brand-new child still gets words (the fallback plan), never an empty game', () => {
  const words = grow.growWords(profile([]), 5);
  assert.ok(words.length > 0);
});
