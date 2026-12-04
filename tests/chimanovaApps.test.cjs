const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const { createLoader } = require('../scripts/story-narration-catalog.cjs');
const d = createLoader()(path.join(__dirname, '../src/data/chimanovaApps.ts'));
test('every link goes to Google Play', () => {
  const urls = [d.ratingUrl(d.PAPULA_PACKAGE), d.appPageUrl('com.example.app'), d.publisherUrl(), ...d.CHIMANOVA_APPS.map(d.openUrlFor)];
  for (const url of urls) assert.ok(url.startsWith('https://play.google.com/store/'), url);
});
test('the rating link opens the reviews of Papula; the publisher link is the pub:chimanova search', () => {
  assert.equal(d.ratingUrl('com.papula.kids'), 'https://play.google.com/store/apps/details?id=com.papula.kids&showAllReviews=true');
  assert.equal(decodeURIComponent(d.publisherUrl()), 'https://play.google.com/store/search?q=pub:chimanova&c=apps');
});
test('an app with a package opens its own page, without one it searches its exact store title', () => {
  assert.equal(d.openUrlFor({ id: 'x', storeTitle: 'X App', nameKu: 'x', taglineKu: '', packageName: 'com.x.app' }), 'https://play.google.com/store/apps/details?id=com.x.app');
  assert.match(decodeURIComponent(d.openUrlFor(d.CHIMANOVA_APPS[0])), /q=Sabata: Family Shopping List&c=apps/);
});
test('the credit line names Chimanova in words, not only the logo', () => assert.equal(d.CHIMANOVA_CREDIT_KU, 'یەکێک لە بەرهەمەکانی چیمانۆڤا'));
