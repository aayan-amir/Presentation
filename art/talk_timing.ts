// How long the talk takes when every screen is shown and explained.
// Usage: npx tsx art/talk_timing.ts
// Each chapter's time = spoken script (at WORDS_PER_MINUTE) + time to point at the screen
// + the page transition; the same numbers drive the timings on /notes/.
import {chapters, WORDS_PER_MINUTE} from '../src/chapters';

const OPENING = 20; // greet, show the 3D terminal, press Enter
const rows = chapters.map(chapter => ({
  chapter: `${String(chapter.index + 1).padStart(2, '0')} ${chapter.title}`,
  words: chapter.notes.script.join(' ').split(/\s+/).filter(Boolean).length,
  seconds: chapter.seconds,
}));
console.table(rows);
const total = OPENING + rows.reduce((sum, row) => sum + row.seconds, 0);
const words = rows.reduce((sum, row) => sum + row.words, 0);
console.log(`${words} words · spoken ${(words / WORDS_PER_MINUTE).toFixed(1)} min · full walkthrough ${(total / 60).toFixed(1)} min (slot 10–15 min)`);
if (total > 15 * 60) process.exitCode = 1;
