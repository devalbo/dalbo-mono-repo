import type { ShownWords } from "dalbo-brands";
import { shownWords } from "dalbo-brands";
import type { FilePath } from "../../../src/adapters/ports.ts";
import type { SlikNumber } from "../../../src/facts/kinds/brands.ts";
import { type ReportedLine, reportedLineSchema } from "../migrate.contract.ts";
import { type HeaderOf, readHeader } from "../read/header.ts";
import { type NameWritten, nameWrittenSchema } from "../read/targets.ts";
import type { BoxAt, MessageFile, Years } from "./boxes.ts";

/**
 * Every message at the commit, its header read in its year (the contract's answers 12, 45): a file with no header is
 * `header-unread`; one the grammar can't read, or whose writer or number isn't its file's, is unknown, and in the
 * author's own box `FORM_UNKNOWN`; two files of a box with one number, `NUMBER_TWICE`. Pure.
 */

/** A message at the commit: its box's owner, its file, and its header as read. */
export interface MessageAt {
  readonly box: NameWritten;
  readonly file: MessageFile;
  readonly header: HeaderOf;
}

/** A message's key, its writer and number (answer 47). */
export const keyOf = (writer: NameWritten | string, number: SlikNumber | number): string =>
  `${writer}/${String(number)}`;

/** The messages at the commit, by key; the first file of a number where a box has two. */
export type MessagesAt = ReadonlyMap<string, MessageAt>;

/** A line a refusal names: where, and the line as written. */
export interface RefusedLine {
  readonly path: FilePath;
  readonly line: ReportedLine;
  readonly why: ShownWords;
}

/** Whom a message to no one is to, as `sliks tx --to nobody` writes it. */
export const NOBODY = nameWrittenSchema.parse("nobody");

const unknown = (why: string): HeaderOf => ({ kind: "unknown", why: shownWords(why) });

/** A file's header, read in its year, checked against the file's own writer and number. */
const headerOf = (owner: NameWritten, file: MessageFile, years: Years): HeaderOf => {
  const year = years.of(owner, file.number);
  if (year === null)
    return unknown("no year: no inbox line reads it, and its box's inbox has no date");
  const header = readHeader(file.text, year);
  if (header.kind !== "read") return header;
  if (header.writer !== owner || header.number !== file.number) {
    return unknown(
      `the header is ${header.writer}'s msg ${String(header.number)}, the file ${owner}'s msg-${String(file.number)}.md`,
    );
  }
  const nobody = header.to.includes(NOBODY);
  return nobody && header.to.length > 1 ? unknown("to nobody and another") : header;
};

/** Every message at the commit, by key. */
export const messagesAt = (boxes: readonly BoxAt[], years: Years): MessagesAt => {
  const all = new Map<string, MessageAt>();
  for (const { owner, messages } of boxes) {
    for (const file of messages) {
      const key = keyOf(owner, file.number);
      if (!all.has(key)) all.set(key, { box: owner, file, header: headerOf(owner, file, years) });
    }
  }
  return all;
};

/** A file's first line, as the report quotes it. */
export const firstLineOf = (text: string): ReportedLine => {
  const end = text.indexOf("\n");
  return reportedLineSchema.parse(end === -1 ? text : text.slice(0, end));
};

/** The author's box's `FORM_UNKNOWN` lines, each header the grammar can't read. */
export const formsUnknown = (box: BoxAt, messages: MessagesAt): readonly RefusedLine[] =>
  box.messages.flatMap((file) => {
    const at = messages.get(keyOf(box.owner, file.number));
    return at?.file === file && at.header.kind === "unknown"
      ? [{ path: file.path, line: firstLineOf(file.text), why: at.header.why }]
      : [];
  });

/** The author's box's `NUMBER_TWICE` lines: each file whose number an earlier file has. */
export const numbersTwice = (box: BoxAt): readonly RefusedLine[] =>
  box.messages.flatMap((file, at) =>
    box.messages.slice(0, at).some((earlier) => earlier.number === file.number)
      ? [
          {
            path: file.path,
            line: firstLineOf(file.text),
            why: shownWords(`msg ${String(file.number)} is in another file too`),
          },
        ]
      : [],
  );
