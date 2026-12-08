// Compares what a child said (speech-recognition alternatives) with the page text.
// Kurdish has no recogniser on Android, so the engine runs as Iraqi Arabic and spells
// Kurdish sounds the Arabic way; matching therefore normalises spelling and tolerates
// small differences. Feedback is always kind: there is no "wrong", only "again".

const MARKS = /[ً-ٰٟ‌‍‎‏.,!?؟،:;"'«»()\-–—…]/g;
const UNIFY: Record<string, string> = { 'ك': 'ک', 'ي': 'ی', 'ى': 'ی', 'ة': 'ە', 'ہ': 'ە', 'ه': 'ە', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ؤ': 'و', 'ڤ': 'ڤ' };

export const normalizeKurdish = (text: string): string =>
  text.replace(MARKS, '').replace(/[كيىةہهأإآؤ]/g, c => UNIFY[c] ?? c).replace(/\s+/g, ' ').trim();

export const wordsOf = (text: string): string[] => normalizeKurdish(text).split(' ').filter(Boolean);

// Vowel letters the Arabic engine often spells differently from Kurdish.
const skeleton = (word: string): string => word.replace(/[ئاەێیۆوۊ]/g, '') || word;

const distance = (a: string, b: string): number => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
};

export const wordsMatch = (expected: string, heard: string): boolean => {
  if (expected === heard) return true;
  const full = 1 - distance(expected, heard) / Math.max(expected.length, heard.length);
  const sa = skeleton(expected), sb = skeleton(heard);
  const core = sa.length >= 2 && sa === sb;
  return full >= 0.7 || core;
};

export type ReadVerdict = 'great' | 'good' | 'again';
export type ReadResult = { words: { word: string; heard: boolean }[]; ratio: number; verdict: ReadVerdict };

export function scoreReading(expectedText: string, alternatives: string[]): ReadResult {
  const expected = wordsOf(expectedText);
  const heardLists = alternatives.map(wordsOf).filter(list => list.length);
  const words = expected.map(word => ({ word, heard: heardLists.some(list => list.some(h => wordsMatch(word, h))) }));
  const ratio = expected.length ? words.filter(w => w.heard).length / expected.length : 0;
  return { words, ratio, verdict: ratio >= 0.8 ? 'great' : ratio >= 0.5 ? 'good' : 'again' };
}
