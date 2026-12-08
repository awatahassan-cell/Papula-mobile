# Story voices (edu-01 … edu-30)

Each page of the 30 educational stories is one recording with several voices and per-word timings, so the reader highlights every word while it is read.

- Cast: narrator = Papula (cloned voice), boys = Bholu, girls = Jessica, mother = Sarah, father = Brian, grandmother = Lily, grandfather = Bill, teacher = Alice, guest = Daniel. See `scripts/story-cast.cjs`.
- Rule: a line inside «…» after «X گوتی:» is spoken by that character; text without «» stays with the narrator.
- Delivery: slower (speed 0.8), `[pause]` after each sentence, calm emotion tags.
- Record / re-record: `ELEVENLABS_API_KEY=… node scripts/generate-story-voices.cjs [--only=edu-05] [--dry]`.
  Answers are cached (`STORY_VOICE_CACHE`), so only changed segments cost credits. Never commit the key.
- Output: `assets/audio/stories/<story>-p<N>.mp3` and `src/data/storyPageAudio.ts` (generated).
- If a page text is edited afterwards the stored hash no longer matches: the app then ignores that recording and
  uses the normal narration; `tests/storyPageAudio.test.cjs` fails until the story is recorded again.
