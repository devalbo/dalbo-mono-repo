import {
  counted,
  defaultBranded,
  type Inferred,
  nonEmptyFreeText,
  type ShownWords,
} from "dalbo-brands";
import { agentSchema, type FileText } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-046b: `dalbo view questions`, what's outstanding for a person or a clanker. By cl-albo1, 2026-12-24. Pure, over
 * the text of the asks' files; in `packages/dalbo/src/pages/views/`.
 */

/** Under the JSON store's root: a folder an agent asked, `for-<agent>`, with a file an asker, `from-<asker>.md`. */
export const ASKS_FOLDER = "backlogs";

/** What's wanted: a thing done, a decision, something read, or a review. */
export const askKindSchema = z.enum(["do", "decide", "read", "review"]);
export type AskKind = Inferred<typeof askKindSchema>;

/** An ask as it's typed: its asker and its number, `cl-rp1/38`. */
export const askNamedSchema = defaultBranded(
  "AskNamed",
  z.string().regex(/^[a-z][a-z0-9-]*\/[1-9][0-9]*$/u),
).schema();
export type AskNamed = Inferred<typeof askNamedSchema>;

/** The day it was asked, in UTC: the first date its `Asked` line has. */
export const askedOnSchema = defaultBranded("AskedOnDay", z.iso.date()).schema();
export type AskedOn = Inferred<typeof askedOnSchema>;

/**
 * An open ask. A word after the question in its heading says where it stands: after a dash, a bracket, two spaces or a bar, and
 * then nothing, or a day and whatever follows, as `(done 2026-12-20 17:48 UTC)`. So the question's own words never do. `done`, `closed`, `answered` or
 * `dropped` closes it; `open` keeps it open, whatever its body says; `later` puts it by. With none of them, a line of its body that begins `Answer`, `Answered` or `Closed` closes it, but not where
 * `in part` or a part's number comes next, with a comma or without: `Answered, 1:` is one part's answer. A part's number has one
 * or two digits, so `Answered 2026-12-24` closes it.
 */
export const askOpenSchema = z.strictObject({
  named: askNamedSchema,
  askedOf: agentSchema,
  askedBy: agentSchema,
  kind: askKindSchema,
  /** Its heading, after `ask <n>: `. */
  question: nonEmptyFreeText("what an ask asks, in a line"),
  askedOn: askedOnSchema,
  /** Its `Blocks` line, or its `Waits on it` line, in the asker's own words: a slice named there may be one it waits for (backlog item 295). */
  holdsUp: nonEmptyFreeText("what an ask holds up, as its asker says it"),
});
export type AskOpen = Inferred<typeof askOpenSchema>;

/** What an open ask has to have, and one may lack. */
export const askLineSchema = z.enum(["Kind", "Asked", "Blocks"]);
export type AskLine = Inferred<typeof askLineSchema>;

/** An open ask that can't be read whole. It's shown, with what it lacks, and never left out. */
export const askLackingSchema = z.strictObject({
  named: askNamedSchema,
  askedOf: agentSchema,
  question: nonEmptyFreeText("what an ask asks, in a line"),
  lacks: z.array(askLineSchema).min(1),
});
export type AskLacking = Inferred<typeof askLackingSchema>;

/** One asker's file, read. */
export interface AsksFile {
  readonly askedOf: Inferred<typeof agentSchema>;
  readonly askedBy: Inferred<typeof agentSchema>;
  readonly text: FileText;
}

/** The answer, as data: the oldest first; those lacking something after. */
export interface AsksStanding {
  readonly open: readonly AskOpen[];
  readonly lacking: readonly AskLacking[];
  /** Those to be asked later, named in a last line of their own. */
  readonly later: readonly AskNamed[];
}
/** `askedOf` null is everybody's. */
export type AsksStandingOf = (
  files: readonly AsksFile[],
  askedOf: Inferred<typeof agentSchema> | null,
) => AsksStanding;

/** One ask's whole entry, open or not, as it's written; null where there's none of that name. */
export type AskWhole = (files: readonly AsksFile[], named: AskNamed) => FileText | null;

export const daysSinceSchema = counted("whole days since an ask", z.int().nonnegative());
/** The answer in words, `today` being the day in UTC. */
export type AsksPrinted = (standing: AsksStanding, today: AskedOn) => ShownWords;
