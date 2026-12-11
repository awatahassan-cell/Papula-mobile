import { ChildProfile } from './types';

export const DEFAULT_STORIES_PER_DAY = 2;
export const MAX_STORIES_PER_DAY = 5;
const dayOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function storiesPerDay(profile: ChildProfile) {
  const value = Math.round(profile.learningPlan?.storiesPerDay ?? DEFAULT_STORIES_PER_DAY);
  return Math.min(MAX_STORIES_PER_DAY, Math.max(1, Number.isFinite(value) ? value : DEFAULT_STORIES_PER_DAY));
}
/** How many stories the child started for the first time today. */
export const newStoriesToday = (profile: ChildProfile, now = new Date()) =>
  Object.values(profile.storyFirstDays ?? {}).filter(day => day === dayOf(now)).length;
/** A story the child has not met yet stays closed once today's new stories are used; stories already started can always be opened again. */
export function storyClosed(profile: ChildProfile, storyId: string, now = new Date()) {
  if (profile.readStoryIds.includes(storyId) || profile.storyFirstDays?.[storyId]) return false;
  return newStoriesToday(profile, now) >= storiesPerDay(profile);
}
/** The profile with this story recorded as started today (first time only). */
export function withStoryStarted(profile: ChildProfile, storyId: string, now = new Date()): ChildProfile {
  if (profile.readStoryIds.includes(storyId) || profile.storyFirstDays?.[storyId]) return profile;
  return { ...profile, storyFirstDays: { ...profile.storyFirstDays, [storyId]: dayOf(now) } };
}
