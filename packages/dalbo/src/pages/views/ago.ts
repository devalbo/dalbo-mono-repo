import { type ShownWords, shownWords } from "dalbo-brands";
import type { Timestamp } from "dalbo-facts";

const MINUTE = 60_000;

/** How long ago: minutes, then hours and minutes, then days. A time after `now`, by a clock ahead of this one, is 0 min. */
export const ago = (at: Timestamp, now: Timestamp): ShownWords => {
  const minutes = Math.max(0, Math.floor((Date.parse(now) - Date.parse(at)) / MINUTE));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (hours === 0) return shownWords(`${String(minutes)} min`);
  if (days === 0) return shownWords(`${String(hours)} h ${String(minutes % 60)} min`);
  return shownWords(days === 1 ? "1 day" : `${String(days)} days`);
};
