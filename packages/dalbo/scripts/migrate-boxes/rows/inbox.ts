import { fileTextSchema } from "../../../src/adapters/ports.ts";
import type { Timestamp } from "../../../src/facts/kinds/brands.ts";
import { type ReportedLine, reportedLineSchema } from "../migrate.contract.ts";
import { isReadingLine, type NamedInLine, readInboxLine } from "../read/inboxLine.ts";
import { type Placed, placeTime, whenIn } from "../read/placing.ts";
import type { TargetWritten } from "../read/targets.ts";
import { type BoxFile, linesOf } from "./boxes.ts";
import type { Unmapped } from "./messages.ts";

/**
 * The author's inbox, read a line at a time (the contract's answers 56, 57, 59 and 65): each line that may name what it
 * read, with what it names and its time placed, the line before's time given to the rules; a line that begins with
 * neither a name nor a date, prose or a parenthesis, names nothing, `reads-nothing`, and gives no time to the next;
 * headings and blank lines aren't lines. A line naming a message with no time a rule places is `unmapped`, in
 * `TIME_UNPLACED`'s place, its number the line's in the file, and no line here (answer 67). Pure.
 */

/** A line of the inbox that names what it read, its time placed; or one that names nothing. */
export type InboxLineAt =
  | {
      readonly kind: "naming";
      readonly line: ReportedLine;
      /** Its line in the inbox, from 1: where a seen it first read is staged from (answer 70). */
      readonly lineAt: number;
      /** What a line names; none for `Read up to`. */
      readonly named: readonly NamedInLine[];
      /** `Read up to`'s floors: each writer's messages up to its number; none for any other line. */
      readonly floors: readonly TargetWritten[];
      readonly placed: Placed;
    }
  | { readonly kind: "none"; readonly line: ReportedLine };

/** The inbox's lines, and those naming a message with no time placed. */
export interface InboxRead {
  readonly lines: readonly InboxLineAt[];
  readonly unplaced: readonly Unmapped[];
}

/** The inbox's lines, read in order, each time placed after the line before's. */
export const inboxRead = (inbox: BoxFile | null): InboxRead => {
  if (inbox === null) return { lines: [], unplaced: [] };
  const lines: InboxLineAt[] = [];
  const unplaced: Unmapped[] = [];
  let before: Timestamp | null = null;
  for (const [at, text] of linesOf(inbox.text).entries()) {
    if (/^\s*(?:#|$)/u.test(text)) continue;
    const line = reportedLineSchema.parse(text);
    if (!isReadingLine(text)) {
      lines.push({ kind: "none", line });
      continue;
    }
    const read = readInboxLine(text);
    const when = whenIn(text);
    const placed: Placed | null =
      when === null ? null : placeTime(when, read.kind === "line" ? before : null);
    const named = read.kind === "line" ? read.named : [];
    const floors = read.kind === "upTo" ? read.floors : [];
    if (placed !== null && read.kind === "line") before = placed.at;
    if (named.length + floors.length === 0) lines.push({ kind: "none", line });
    else if (placed === null) {
      unplaced.push({
        kind: "unmapped",
        path: inbox.path,
        line: at + 1,
        text: fileTextSchema.parse(text),
        instead: "TIME_UNPLACED",
      });
    } else lines.push({ kind: "naming", line, lineAt: at + 1, named, floors, placed });
  }
  return { lines, unplaced };
};
