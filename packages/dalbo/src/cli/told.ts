import type { Message, MessageTerm } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Say, Style } from "#src/adapters/ports.ts";

/**
 * A message laid out for a terminal (slice-002a1's plan, Design 17): what's wrong after `lead`,
 * then each part after a line break (what to do) on a line of its own, indented two past `base`;
 * a part wrapped carries on four past `base`, so wrapped words never read as what to do (devalbo:
 * "wrapping - yes, use line breaks to help with clarity"; cl-albo1, at validation step 13).
 */

/** Columns a part's wrapped lines are indented past `base`. */
const HANG = "    ";

/** Columns what to do is indented past `base`. */
const TODO = "  ";

/** A message's parts, between its line breaks. */
const partsOf = (said: Message): readonly Message[] => {
  let current: MessageTerm[] = [];
  const parts = [current];
  for (const term of said) {
    if (term.type === "lineBreak") {
      current = [];
      parts.push(current);
    } else {
      current.push(term);
    }
  }
  return parts;
};

/** How a message is laid out: what comes before it, the indent its lines are under, its style. */
export interface Layout {
  /** Before its first part, on the same line: `dalbo: CODE: `, or a note's indent. */
  readonly lead: string;
  /** The indent every line after the first is under: none for dalbo's lines, a note's for notes. */
  readonly base: string;
  readonly within?: Style | null;
}

/** `said` laid out as `layout` says, `lead` first. */
export const told = (
  say: Say,
  said: Message,
  { lead, base, within = null }: Layout,
): ShownWords => {
  const hang = `${base}${HANG}`;
  const lines = partsOf(said).map((part, index) => {
    const before = index === 0 ? lead : `${base}${TODO}`;
    const words = say(part, { initialWidth: before.length, margin: hang.length, within });
    // Optique leaves the space it wrapped at; it's dropped with the line's end.
    return `${before}${words.replaceAll(/ +\n/gu, "\n").replaceAll("\n", `\n${hang}`)}`;
  });
  return shownWords(lines.join("\n"));
};
