import { STORY_PAGE_AUDIO } from '../data/storyPageAudio';
import type { OfflineTrack } from '../data/offlineAudio';

/** Same function as in scripts/generate-story-voices.cjs. */
export const storyTextHash = (text: string): string => { let h = 5381; for (const ch of text) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0; return h.toString(36); };

/**
 * The recorded reading of one story page (narrator and characters, with word timings), or undefined when the page
 * has no recording or its text was edited after it was recorded (then the normal sentence-by-sentence narration plays).
 */
export function storyPageTrack(storyId: string, pageNumber: number, text: string): OfflineTrack | undefined {
  const row = STORY_PAGE_AUDIO[`${storyId}:${pageNumber}`];
  if (!row || row.hash !== storyTextHash(text)) return undefined;
  return { source: row.source, start: 0, end: row.end, timings: row.timings };
}
