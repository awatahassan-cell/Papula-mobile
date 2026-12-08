const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const { scoreReading, normalizeKurdish } = require('../scripts/story-narration-catalog.cjs').createLoader()(path.resolve(__dirname, '../src/services/readAloud.ts'));
const page = 'دارا و بێچووە پشیلەکە لە باخچە یاری دەکەن.';
test('Arabic-style spelling of the same sounds is accepted', () => {
  assert.equal(normalizeKurdish('كتێب،'), 'کتێب');
  assert.equal(scoreReading(page, [page]).verdict, 'great');
  assert.equal(scoreReading(page, ['دارا و بيچووه پشيلهكه له باخچه ياري دهكهن']).verdict, 'great');
});
test('partial reading is encouraged, silence or unrelated speech says again', () => {
  assert.equal(scoreReading(page, ['دارا و بێچووە پشیلەکە لە باخچە']).verdict, 'good');
  assert.equal(scoreReading(page, ['hello world']).verdict, 'again');
  assert.equal(scoreReading(page, []).verdict, 'again');
});
test('the best of several alternatives counts per word', () => {
  const r = scoreReading('سێو مۆز', ['سێو', 'مۆز']);
  assert.ok(r.words.every(w => w.heard));
});
