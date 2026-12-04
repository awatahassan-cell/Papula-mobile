/**
 * Other apps by Chimanova, shown to parents (Parent area → bottom of the page).
 * An offline app cannot ask Google Play for a rating, so the rating is typed here and updated with each release.
 * `listed: false` keeps an app out of the list until it is on Google Play with its real package name and rating.
 */
export interface ChimanovaApp {
  id: string;
  nameKu: string;
  taglineKu: string;
  /** Google Play package name, e.g. com.example.app */
  packageName: string;
  /** Rating shown on Google Play (0–5, one decimal). Leave out until it is known; the stars are then hidden. */
  rating?: number;
  /** How many ratings, as text, e.g. "١٢٠" */
  ratingCountKu?: string;
  listed: boolean;
}

export const CHIMANOVA_APPS: ChimanovaApp[] = [
  { id: 'tooty-kids', nameKu: 'Tooty Kids', taglineKu: 'ئینگلیزی و عەرەبی بۆ منداڵان، بە یاری', packageName: 'com.tootykids.app', listed: false },
];

export const playStoreUrl = (packageName: string) => `https://play.google.com/store/apps/details?id=${packageName}`;
export const listedChimanovaApps = (apps: ChimanovaApp[] = CHIMANOVA_APPS) => apps.filter(app => app.listed && /^[a-z][\w]*(\.[\w]+)+$/i.test(app.packageName));
