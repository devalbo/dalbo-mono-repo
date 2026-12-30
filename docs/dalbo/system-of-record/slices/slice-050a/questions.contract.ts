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
 * slice-050a: `dalbo view questions`, what waits for a person or a clanker, whole, and with the line that answers it. By cl-albo1,
 * 2026-12-30, in place of slice-046b's. Pure, over the text of the asks' files; in `packages/dalbo/src/pages/views/asks/`.
 *
 * **An ask stands where its heading's mark says, and nothing in its words changes that.** One with no mark is shown, and says so.
 */

/** Under the JSON store's root: a folder an agent asked, `for-<agent>`, with a file an asker, `from-<asker>.md`. */
export const ASKS_FOLDER = "backlogs";

/** What's wanted: a thing done, a decision, something read, or a review. */
export const askKindSchema = z.enum(["do", "decide", "read", "review"]);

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
 * The word that ends an ask's heading, set off by a dash, a bracket, two spaces or a bar: `- done 2026-12-29T18:29:24.388Z`. After it
 * comes nothing, or a day or a whole time and whatever follows. `open` waits; `later` is put by; each of the others closes it.
 */
export const askMarkSchema = z.enum([
  "open",
  "later",
  "done",
  "closed",
  "answered",
  "dropped",
  "withdrawn",
]);
export type AskMark = Inferred<typeof askMarkSchema>;

/** An ask marked `open`, whose turn is with the one asked. */
export const askOpenSchema = z.strictObject({
  named: askNamedSchema,
  askedOf: agentSchema,
  askedBy: agentSchema,
  kind: askKindSchema,
  /** Its heading, after `ask <n>: `, without its mark. */
  question: nonEmptyFreeText("what an ask asks, in a line"),
  askedOn: askedOnSchema,
  /**
   * Its `Blocks` line, or its `Waits on it` line, whole, in the asker's own words. Null where that says `nothing`, and then no more, a
   * full stop, or a `;` and why. Any other words hold something up, `nothing till …` among them: so a line that's read
   * wrongly puts an ask too high, and never too low.
   */
  holdsUp: nonEmptyFreeText("what an ask holds up, as its asker says it").nullable(),
});
export type AskOpen = Inferred<typeof askOpenSchema>;

/** What an open ask has to have, and one may lack: `Mark` is its heading's, and the others are lines of its body. */
export const askLineSchema = z.enum(["Mark", "Kind", "Asked", "Blocks"]);
export type AskLine = Inferred<typeof askLineSchema>;

/** An ask that can't be read whole. It's shown, with what it lacks, and never left out. */
export const askLackingSchema = z.strictObject({
  named: askNamedSchema,
  askedOf: agentSchema,
  question: nonEmptyFreeText("what an ask asks, in a line"),
  lacks: z.array(askLineSchema).min(1).readonly(),
});
export type AskLacking = Inferred<typeof askLackingSchema>;

/** One asker's file, read. */
export interface AsksFile {
  readonly askedOf: Inferred<typeof agentSchema>;
  readonly askedBy: Inferred<typeof agentSchema>;
  readonly text: FileText;
}

/** The answer, as data. Every ask that's neither closed nor put by is in exactly one of the first three. */
export interface AsksStanding {
  /** Those that hold something up first; in each half, the longest waiting first. */
  readonly open: readonly AskOpen[];
  readonly lacking: readonly AskLacking[];
  /** Open, and waiting for its asker: its `Turn` line begins with the asker's name, or with `the asker`. */
  readonly withAsker: readonly AskNamed[];
  /** Those marked `later`. */
  readonly later: readonly AskNamed[];
}
/** `askedOf` null is everybody's. */
export type AsksStandingOf = (
  files: readonly AsksFile[],
  askedOf: Inferred<typeof agentSchema> | null,
) => AsksStanding;

/** One ask, closed or not: its entry as it's written, and who asked it of whom. Its mark is null where it has none. */
export interface AskFound {
  readonly named: AskNamed;
  readonly askedOf: Inferred<typeof agentSchema>;
  readonly askedBy: Inferred<typeof agentSchema>;
  readonly mark: AskMark | null;
  readonly text: FileText;
}
/** Null where there's none of that name. */
export type AskWhole = (files: readonly AsksFile[], named: AskNamed) => AskFound | null;

export const daysSinceSchema = counted("whole days since an ask", z.int().nonnegative());
/** The page in words, `today` being the day in UTC. */
export type AsksPrinted = (standing: AsksStanding, today: AskedOn) => ShownWords;

/**
 * One ask in words: its text, and under it, where nothing has closed it, the command that answers it, which runs as it's printed:
 * `pnpm dalbo sliks tx "cl-ops1/32: yes" --to cl-ops1 --author devalbo`, from the one asked to the asker. It's a request, so the asker's poll shows it.
 */
export type AskPrinted = (ask: AskFound) => ShownWords;
