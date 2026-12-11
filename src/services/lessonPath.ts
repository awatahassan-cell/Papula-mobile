import { mockLetters } from '../data/mockLetters';
import { ChildProfile, LessonProgress, LessonStep } from './types';

export const isLessonComplete = (profile: ChildProfile, id: string) => {
  const garden = profile.gardenQuests?.[id] || (id === 'ba' ? profile.gardenQuest : undefined);
  const finished = ['listen','find','build','write'].every(step=>garden?.steps?.includes(step as never));
  const flower = Number.isInteger(garden?.flowerSpot) && garden!.flowerSpot! >= 0 && garden!.flowerSpot! < 3;
  return profile.masteredLetterIds.includes(id) || !!profile.lessonProgress?.[id]?.completedAt
    || (finished && (garden?.steps.includes('story') || flower));
};

/** Letters whose lesson is complete by any route: the flower journey, the old lesson, or writing mastery. */
export const completedLetterIds = (profile: ChildProfile): string[] => mockLetters.filter(letter => isLessonComplete(profile, letter.id)).map(letter => letter.id);

const dayOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
/** The day a lesson was first finished (flower journey or old lesson), or undefined when unknown. */
export function completedDay(profile: ChildProfile, id: string): string | undefined {
  const stamps = [profile.playJourneys?.[id]?.completedAt, profile.lessonProgress?.[id]?.completedAt].filter((stamp): stamp is string => !!stamp && !Number.isNaN(new Date(stamp).getTime()));
  return stamps.length ? dayOf(new Date(stamps.sort()[0])) : undefined;
}
export const MAX_LETTERS_PER_DAY = 5;
/** The parent's plan, clamped to something usable. */
export function learningPlan(profile: ChildProfile) {
  const perDay = Math.round(profile.learningPlan?.lettersPerDay ?? 1);
  const start = mockLetters.findIndex(letter => letter.id === profile.learningPlan?.startLetterId);
  return { lettersPerDay: Math.min(MAX_LETTERS_PER_DAY, Math.max(1, Number.isFinite(perDay) ? perDay : 1)), startIndex: Math.max(0, start) };
}
/** The letters the child finished today. */
export const todaysLetters = (profile: ChildProfile, now = new Date()) => {
  const today = dayOf(now);
  return mockLetters.filter(letter => isLessonComplete(profile, letter.id) && completedDay(profile, letter.id) === today);
};
/** The first letter the child finished today, if any. */
export const todaysLetter = (profile: ChildProfile, now = new Date()) => todaysLetters(profile, now)[0];
/** True while the next new letter waits for tomorrow because today's quota of letters is already done. */
export const nextLetterWaits = (profile: ChildProfile, now = new Date()) =>
  todaysLetters(profile, now).length >= learningPlan(profile).lettersPerDay && mockLetters.some((letter, index) => index >= learningPlan(profile).startIndex && !isLessonComplete(profile, letter.id));

export function lessonPath(profile: ChildProfile, now = new Date()) {
  const { startIndex } = learningPlan(profile);
  const first = mockLetters.findIndex((letter, index) => index >= startIndex && !isLessonComplete(profile, letter.id));
  const waiting = nextLetterWaits(profile, now);
  return mockLetters.map((letter, index) => ({
    letter, index,
    status: isLessonComplete(profile, letter.id) ? 'completed' as const
      : index === first ? 'current' as const : index < startIndex ? 'open' as const : 'locked' as const,
    waiting: index === first && waiting,
  }));
}

export const isLessonUnlocked = (profile: ChildProfile, id: string) =>
  lessonPath(profile).some(node => node.letter.id === id && node.status !== 'locked');
export const nextLessonLetter = (profile: ChildProfile) =>
  lessonPath(profile).find(node => node.status === 'current')?.letter;

export function lessonChecklist(profile: ChildProfile, id: string) {
  const progress = profile.lessonProgress?.[id];
  const complete = isLessonComplete(profile, id);
  return [
    { label: 'گوێ لە پیتەکە بگرە', done: complete || !!progress?.listened },
    { label: 'شێوەکانی بناسە', done: complete || !!progress?.formsPassed },
    { label: 'سێ وشەکە ببینە', done: complete || (progress?.seenExampleIds.length || 0) >= 3 },
    { label: 'لە سێ وشەدا بیدۆزەوە', done: complete || (progress?.recognizedExampleIds.length || 0) >= 3 },
    { label: 'پیتەکە بنووسە', done: complete || !!profile.writingProgress?.[id]?.tracePassed },
  ];
}

export function lessonResumeStep(profile: ChildProfile, id: string) {
  if (isLessonComplete(profile, id)) return 0;
  const index = lessonChecklist(profile, id).findIndex(item => !item.done);
  return index < 0 ? 4 : index;
}

export function reconcileLessons(profile: ChildProfile, now = new Date()): ChildProfile {
  const progress = { ...profile.lessonProgress };
  let reward = 0;
  for (const letter of mockLetters) {
    const record = progress[letter.id];
    if (!record || record.completedAt || profile.masteredLetterIds.includes(letter.id)) continue;
    if (lessonChecklist({ ...profile, lessonProgress: progress }, letter.id).every(item => item.done)) {
      progress[letter.id] = { ...record, completedAt: now.toISOString() };
      reward += 2;
    }
  }
  return { ...profile, lessonProgress: progress, stars: profile.stars + reward };
}

export function applyLessonStep(profile: ChildProfile, id: string, step: LessonStep, exampleId?: string): ChildProfile {
  const letter = mockLetters.find(item => item.id === id);
  if (!letter || !isLessonUnlocked(profile, id)) return profile;
  const record: LessonProgress = profile.lessonProgress?.[id] || {
    listened: false, formsPassed: false, seenExampleIds: [], recognizedExampleIds: [],
  };
  if ((step === 'listening' && record.listened) || (step === 'forms' && record.formsPassed)) return profile;
  if (step === 'example' || step === 'recognition') {
    if (!exampleId || !letter.exampleWords.some(word => word.id === exampleId)) return profile;
    if ((step === 'example' ? record.seenExampleIds : record.recognizedExampleIds).includes(exampleId)) return profile;
  }
  const next = { ...record };
  if (step === 'listening') next.listened = true;
  if (step === 'forms') next.formsPassed = true;
  if (exampleId && letter.exampleWords.some(word => word.id === exampleId)) {
    if (step === 'example') next.seenExampleIds = [...new Set([...record.seenExampleIds, exampleId])];
    if (step === 'recognition') next.recognizedExampleIds = [...new Set([...record.recognizedExampleIds, exampleId])];
  }
  return reconcileLessons({ ...profile, lessonProgress: { ...profile.lessonProgress, [id]: next } });
}

/** The letters whose lesson the child has finished: games ask only about these. */
export const learnedLetters = (profile: ChildProfile) => {
  const done = new Set(completedLetterIds(profile));
  return mockLetters.filter(letter => done.has(letter.id));
};

/**
 * Wrong choices for a letter question. Finished letters come first (look-alikes before the rest); only while the child
 * knows too few letters is the list topped up with the next letters in the alphabet that look least like the answer.
 */
export function wrongLetters(profile: ChildProfile, target: { id: string }, count: number, lookAlikeIds: string[] = []) {
  const known = learnedLetters(profile).filter(letter => letter.id !== target.id);
  const byLookAlike = (a: { id: string }, b: { id: string }) => Number(lookAlikeIds.includes(b.id)) - Number(lookAlikeIds.includes(a.id));
  const chosen = [...known].sort(byLookAlike).slice(0, count);
  if (chosen.length < count) {
    const start = Math.max(0, mockLetters.findIndex(letter => letter.id === target.id));
    const rest = mockLetters.map((_, i) => mockLetters[(start + 1 + i) % mockLetters.length])
      .filter(letter => letter.id !== target.id && !chosen.some(item => item.id === letter.id) && !lookAlikeIds.includes(letter.id));
    chosen.push(...rest.slice(0, count - chosen.length));
  }
  return chosen;
}

/** True while the child has not yet started or completed any step on the learning path. */
export const isAtFirstStep = (profile: ChildProfile): boolean =>
  completedLetterIds(profile).length === 0
  && !Object.values(profile.playJourneys || {}).some(j => j.rounds.length > 0 || !!j.completedAt)
  && !Object.values(profile.lessonProgress || {}).some(p => p.listened || p.formsPassed || p.seenExampleIds.length > 0 || p.recognizedExampleIds.length > 0 || !!p.completedAt)
  && !(profile.gardenQuest?.steps.length)
  && !Object.values(profile.gardenQuests || {}).some(q => q.steps.length > 0);

/** True on the child's very first opening of the home screen while still at the first step of the path. */
export const needsFirstHomeWelcome = (profile: ChildProfile): boolean =>
  !profile.firstWelcomeSeen && isAtFirstStep(profile);
