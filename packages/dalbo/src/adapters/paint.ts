import { styleText } from "node:util";
import { shownWords } from "dalbo-brands";
import type { Paint, Style } from "./ports.ts";

/**
 * dalbo's words styled for a terminal, with Node's `util.styleText` (slice-002a1's plan, Design 3;
 * no dependency): ids, states, people's own words, dalbo's notes on what's wrong, and the
 * maintainer's commands, each set apart from dalbo's plain lines. Tried with devalbo, 2026-12-06:
 * "this is OK to start... it can always be tweaked later".
 */

/** How a terminal shows each kind of words. */
const STYLES: Readonly<Record<Style, Parameters<typeof styleText>[0]>> = {
  id: ["bold", "cyan"],
  free: "italic",
  trouble: "magenta",
  command: "green",
  planned: "yellow",
  backlog: "dim",
  building: "blue",
  "landed-on-parent": "green",
  "landed-on-main": "green",
  dropped: "gray",
};

/** Whether to color: on a terminal, unless `NO_COLOR` is set to anything (no-color.org). */
export const colorWanted = (terminal: boolean, noColor: string | null): boolean =>
  terminal && noColor === null;

/** Words styled for a terminal when `colored`; as they are when not. */
export const paintFor =
  (colored: boolean): Paint =>
  (style, words) =>
    colored ? shownWords(styleText(STYLES[style], words, { validateStream: false })) : words;
