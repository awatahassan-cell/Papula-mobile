/** The value each educational story teaches, for the filter chips on the stories shelf. */
export const STORY_THEMES = [
  { id: 'kind', ku: 'میهرەبانی' },
  { id: 'respect', ku: 'ڕێز و خێزان' },
  { id: 'nature', ku: 'سروشت' },
  { id: 'honesty', ku: 'ڕاستگۆیی' },
  { id: 'faith', ku: 'نزا و سوپاس' },
  { id: 'patience', ku: 'ئارامی و زانست' },
] as const;
export type StoryThemeId = typeof STORY_THEMES[number]['id'];

const BY_NUMBER: Record<StoryThemeId, number[]> = {
  kind: [1, 3, 4, 10, 11, 12, 21, 23, 26],
  respect: [7, 8, 9, 15],
  nature: [5, 6, 14, 18, 28],
  honesty: [2, 16, 19, 24],
  faith: [13, 17, 25, 29],
  patience: [20, 22, 27, 30],
};
/** `edu-07` → 'respect'; stories outside the 30 have no theme. */
export const storyTheme = (storyId: string): StoryThemeId | undefined => {
  const number = Number(/^edu-(\d+)$/.exec(storyId)?.[1]);
  return (Object.keys(BY_NUMBER) as StoryThemeId[]).find(theme => BY_NUMBER[theme].includes(number));
};
