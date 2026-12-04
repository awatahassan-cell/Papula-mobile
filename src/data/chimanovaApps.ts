/**
 * Other apps by Chimanova, shown to parents (Parent area → bottom of the page), and the link to rate Papula.
 * Every link goes to Google Play. An app with a `packageName` opens its own page; without one it opens a Google Play search
 * for its exact store title, and the «all apps» link opens the publisher search (`pub:chimanova`).
 */
export interface ChimanovaApp {
  id: string;
  /** The title exactly as on Google Play (used for the search link). */
  storeTitle: string;
  nameKu: string;
  taglineKu: string;
  /** Google Play package name (e.g. com.example.app). Add it to open the app's own page and its reviews. */
  packageName?: string;
}

export const PAPULA_PACKAGE = 'com.papula.kids';
export const CHIMANOVA_NAME_KU = 'چیمانۆڤا';
export const CHIMANOVA_CREDIT_KU = 'یەکێک لە بەرهەمەکانی چیمانۆڤا';

export const CHIMANOVA_APPS: ChimanovaApp[] = [
  { id: 'sabata', storeTitle: 'Sabata: Family Shopping List', nameKu: 'Sabata', taglineKu: 'لیستی کڕینی خێزان' },
  { id: 'chra', storeTitle: 'Chra | چرا', nameKu: 'چرا', taglineKu: 'کتێب و سەرچاوە' },
];

const PLAY = 'https://play.google.com/store';
export const appPageUrl = (packageName: string) => `${PLAY}/apps/details?id=${packageName}`;
/** The page of an app with its reviews open, so a parent lands right where they can rate. */
export const ratingUrl = (packageName: string) => `${appPageUrl(packageName)}&showAllReviews=true`;
export const searchUrl = (query: string) => `${PLAY}/search?q=${encodeURIComponent(query)}&c=apps`;
export const publisherUrl = () => searchUrl('pub:chimanova');
export const openUrlFor = (app: ChimanovaApp) => app.packageName ? appPageUrl(app.packageName) : searchUrl(app.storeTitle);
