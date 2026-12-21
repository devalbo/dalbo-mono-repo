import type { SlikNumber } from "../../../src/facts/kinds/brands.ts";
import { type WhenWritten, whenIn } from "./placing.ts";
import {
  groupOf,
  NAME,
  type NameWritten,
  nameWrittenSchema,
  numberList,
  numbersOf,
  type TargetWritten,
  targetsOf,
  upTo,
} from "./targets.ts";

/**
 * An inbox line, read by the messages it names, not by forms listed (the contract's answer 56): those before its
 * first `read`, `seen` or `followed`, or, in a line of devalbo's or one that begins with its time, those after its
 * `poll`, or after a `Seen …:` (cl-ops1's, none to it); its time the first date and time in it. An aside, `(63 not to me)` or `81 (to cl-ops1)`, names one for the
 * record alone (answer 57). A line that begins with neither a name nor a date names nothing. Pure.
 */

/** A message an inbox line names: an aside's, for the record, writes nothing. */
export interface NamedInLine {
  readonly writer: NameWritten;
  readonly number: SlikNumber;
  readonly aside: boolean;
}

/** `**Read up to: cl-albo1 506, …**`: each writer's floor (Design 1's R5). */
export interface ReadUpTo {
  readonly kind: "upTo";
  readonly floors: readonly TargetWritten[];
}

/** A line: what it names, its time as written, and whether it's a message read again, which adds no seen (56). */
export interface InboxLineRead {
  readonly kind: "line";
  readonly named: readonly NamedInLine[];
  readonly when: WhenWritten | null;
  readonly again: boolean;
}

export type InboxLineOf = ReadUpTo | InboxLineRead;

const LIST = numberList(true);
const REF = new RegExp(
  String.raw`(?:\b(${NAME})\s+(?:msgs?\s+)?|(?<![\w-])(?!and\b)([a-z][\w-]*)\s+msgs?\s+)(${LIST})`,
  "gu",
);
const STARTS_NAMING = new RegExp(
  String.raw`^(?:${NAME}\s+(?:msgs?\s+)?\d|[a-z][\w-]*(?: [a-z][\w-]*)? msgs? \d)`,
  "u",
);
const STARTS_DATED = /^(?:devalbo\s+)?\d{4}-\d\d-\d\d/u;
const SEEN = /^Seen\b[^:]*:\s*/u;
const POLL = /\bpoll\b[;:]?\s*(?:read\b:?\s*)?/u;
const UP_TO = new RegExp(String.raw`(${NAME})\s+(\d+)`, "gu");

/** Whether a line is one that may name what it read: it begins with a name, a date or `Seen` (answer 59); prose isn't. */
export const isReadingLine = (line: string): boolean =>
  /^\*\*Read up to\b/u.test(line) ||
  SEEN.test(line) ||
  STARTS_DATED.test(line) ||
  STARTS_NAMING.test(line);

/** The part of a line that names what it read, or none. */
const namingPart = (line: string): string => {
  const seen = SEEN.exec(line);
  if (seen !== null) return upTo(line.slice(seen[0].length), /;/u);
  if (STARTS_DATED.test(line)) {
    const poll = POLL.exec(line);
    return poll === null ? "" : upTo(line.slice(poll.index + poll[0].length), /;|\bread\b/u);
  }
  return STARTS_NAMING.test(line) ? upTo(line, /\b(?:read|seen|followed|answered)\b/u) : "";
};

/** Asides marked `#`, so a list reads them as the record's alone; any other parenthesis dropped. */
const asidesMarked = (part: string): string =>
  part
    .replaceAll(/(\d+)\s*\(to\b[^)]*\)/gu, "#$1")
    .replaceAll(
      /\(\s*(\d+(?:\s*(?:,|and|to)\s*\d+)*)\s+(?:not\s+)?to\b[^)]*\)/gu,
      (_whole, list: string) => ` and ${list.replaceAll(/(\d+)/gu, "#$1")}`,
    )
    .replaceAll(/\([^)]*\)/gu, " ");

/** The messages a part names, each writer's numbers its own. */
const namedIn = (part: string): readonly NamedInLine[] =>
  [...asidesMarked(part).matchAll(REF)].flatMap((found) => {
    const writer = nameWrittenSchema.parse(found[1] ?? groupOf(found, 2));
    return numbersOf(groupOf(found, 3)).map(({ number, aside }) => ({ writer, number, aside }));
  });

/** An inbox's line, read. */
export const readInboxLine = (line: string): InboxLineOf => {
  if (/^\*\*Read up to\b/u.test(line)) {
    const floors = [...line.slice(2, line.indexOf("**", 2)).matchAll(UP_TO)].flatMap((found) =>
      targetsOf(nameWrittenSchema.parse(groupOf(found, 1)), groupOf(found, 2)),
    );
    return { kind: "upTo", floors };
  }
  return {
    kind: "line",
    named: namedIn(namingPart(line)),
    when: whenIn(line),
    again: /\bread again\b/u.test(line),
  };
};
