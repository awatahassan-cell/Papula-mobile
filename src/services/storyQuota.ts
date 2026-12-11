import { ChildProfile } from './types';

export const DEFAULT_STORIES_PER_DAY = 2;
export const MAX_STORIES_PER_DAY = 5;
const dayOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function storiesPerDay(profile: ChildProfile) {
  const value = Math.round(profile.learningPlan?.storiesPerDay ?? DEFAULT_STORIES_PER_DAY);
  return Math.min(MAX_STORIES_PER_DAY, Math.max(1, Number.isFinite(value) ? value : DEFAULT_STORIES_PER_DAY));
}
/** How many different stories the child opened today (new or read before). */
export const newStoriesToday = (profile: ChildProfile, now = new Date()) =>
  Object.values(profile.storyFirstDays ?? {}).filter(day => day === dayOf(now)).length;
/** Once today's stories are used, any other story waits for tomorrow; a story already opened today can be reopened freely. */
export function storyClosed(profile: ChildProfile, storyId: string, now = new Date()) {
  if (profile.storyFirstDays?.[storyId] === dayOf(now)) return false;
  return newStoriesToday(profile, now) >= storiesPerDay(profile);
}
/** The profile with this story recorded as opened today. */
export function withStoryStarted(profile: ChildProfile, storyId: string, now = new Date()): ChildProfile {
  if (profile.storyFirstDays?.[storyId] === dayOf(now)) return profile;
  return { ...profile, storyFirstDays: { ...profile.storyFirstDays, [storyId]: dayOf(now) } };
}
