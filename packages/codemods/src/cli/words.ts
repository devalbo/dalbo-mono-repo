import { shownWords, type ShownWords } from "dalbo-brands";
import type { CodemodReport } from "#src/codemod.contract.ts";
import type { Text } from "#src/sweeps/code.ts";

/** How a report's put into words, whichever codemod it's of. */

type Count = CodemodReport["left"]["length"];

/** `1 place`, `2 places`, `0 places`. */
export const timesOf = (times: Count, what: Text): Text =>
  `${times} ${what}${times === 1 ? "" : "s"}`;

/** A heading and what's under it; nothing where that's nothing. */
export const under = (heading: Text, lines: readonly ShownWords[]): readonly ShownWords[] =>
  lines.length === 0 ? [] : [shownWords(`${heading}:`), ...lines];
