const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const { createLoader } = require('../scripts/story-narration-catalog.cjs');
const { CHIMANOVA_APPS, listedChimanovaApps, playStoreUrl } = createLoader()(path.join(__dirname, '../src/data/chimanovaApps.ts'));
test('only apps marked as listed, with a real package name, are shown to parents', () => {
  assert.equal(listedChimanovaApps(CHIMANOVA_APPS).every(app => app.listed), true);
  assert.deepEqual(listedChimanovaApps([{ id: 'a', nameKu: 'a', taglineKu: '', packageName: 'not a package', listed: true }, { id: 'b', nameKu: 'b', taglineKu: '', packageName: 'com.example.b', listed: false }]), []);
  assert.equal(listedChimanovaApps([{ id: 'c', nameKu: 'c', taglineKu: '', packageName: 'com.example.c', rating: 4.6, listed: true }]).length, 1);
  assert.equal(playStoreUrl('com.example.c'), 'https://play.google.com/store/apps/details?id=com.example.c');
});
test('a rating, when given, is between 0 and 5', () => {
  for (const app of CHIMANOVA_APPS) if (app.rating !== undefined) assert.ok(app.rating >= 0 && app.rating <= 5, app.id);
});
