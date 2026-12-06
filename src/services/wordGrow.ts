import { ChildProfile } from './types';
import { LEARNING_WORDS, LearningWord, shuffled, wordPlan } from './learningEngine';
import { completedLetterIds, wrongLetters } from './lessonPath';
import { mockLetters } from '../data/mockLetters';

/**
 * «Letter by letter»: the child adds the letters of a word one after another and the word grows on the screen
 * (ک ← کو ← کور ← کورد …). Only words made of letters the child has already finished are used; a child who has
 * finished too few letters gets the words with the fewest unknown letters, so the game is never empty.
 */
export const GROW_ROUNDS = 5;

export function growWords(profile: ChildProfile, count = GROW_ROUNDS, random: () => number = Math.random): LearningWord[] {
  const known = new Set([...profile.masteredLetterIds, ...completedLetterIds(profile)]);
  const made = LEARNING_WORDS.filter(word => word.units.length >= 3 && word.units.length <= 6 && word.letterIds.every(id => known.has(id)));
  if (made.length >= 3) {
    const fresh = made.filter(word => !profile.learnedWordIds?.includes(word.id));
    return shuffled(fresh.length >= 3 ? fresh : made, random).slice(0, count);
  }
  return wordPlan(profile, count);
}

/** The letter to add at `step` and two wrong ones (finished letters first, never the right one). */
export function growChoices(profile: ChildProfile, word: LearningWord, step: number, random: () => number = Math.random): string[] {
  const rightId = word.letterIds[step], right = word.units[step];
  const wrong = wrongLetters(profile, { id: rightId }, 4).map(letter => letter.glyph).filter(glyph => glyph !== right);
  const unique = [...new Set(wrong)].slice(0, 2);
  // Safety: two wrong choices even for a child who knows almost no letters.
  for (const letter of mockLetters) { if (unique.length >= 2) break; if (letter.glyph !== right && !unique.includes(letter.glyph)) unique.push(letter.glyph); }
  return shuffled([right, ...unique], random);
}

/** What is on the screen after `step` letters have been added. */
export const grownWord = (word: LearningWord, step: number) => word.units.slice(0, step).join('');
