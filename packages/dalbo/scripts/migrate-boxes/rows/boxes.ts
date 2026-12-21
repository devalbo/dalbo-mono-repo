import {
  type CommittedFile,
  type FilePath,
  filePathSchema,
  type FileText,
} from "../../../src/adapters/ports.ts";
import { type SlikNumber, slikNumberSchema } from "../../../src/facts/kinds/brands.ts";
import { readInboxLine } from "../read/inboxLine.ts";
import { groupOf, type NameWritten, nameWrittenSchema } from "../read/targets.ts";

/**
 * The boxes at the commit, as `Code.filesAt` gives the messages folder's files (the contract's correspondence): each
 * `by-<writer>/` its `msg-<N>.md` files, its `inbox.md`, and the rest; the `to-<agent>.md` indexes are none of these
 * (answer 22, 57's Q2). And the year each header was written in, which it doesn't say (answer 12). Pure.
 */

/** Where the boxes are, the repo's path. */
export const MESSAGES_FOLDER = filePathSchema.parse("docs/dalbo/system-of-record/sliks/messages");

/** A file in a box: its path, the repo's, and its text. */
export interface BoxFile {
  readonly path: FilePath;
  readonly text: FileText;
}

/** A message file, its number its name's. */
export interface MessageFile extends BoxFile {
  readonly number: SlikNumber;
}

/** A writer's box at the commit. */
export interface BoxAt {
  readonly owner: NameWritten;
  readonly messages: readonly MessageFile[];
  readonly inbox: BoxFile | null;
  /** Every other file but the indexes: `not-a-message`. */
  readonly others: readonly BoxFile[];
}

const IN_BOX = /^by-([^/]+)\/(.+)$/u;
const MESSAGE = /^msg-(?<number>\d+)\.md$/u;
const INDEX = /^to-[^/]+\.md$/u;

/** A box gathering its files. */
interface Gathering {
  readonly messages: MessageFile[];
  inbox: BoxFile | null;
  readonly others: BoxFile[];
}

/** The boxes among the messages folder's files, in the order given: `filesAt`'s byte order, so by owner. */
export const boxesIn = (files: readonly CommittedFile[]): readonly BoxAt[] => {
  const boxes = new Map<string, Gathering>();
  for (const { path, text } of files) {
    const found = IN_BOX.exec(path.slice(MESSAGES_FOLDER.length + 1));
    if (found === null) continue;
    const [owner, name] = [groupOf(found, 1), groupOf(found, 2)];
    const box = boxes.get(owner) ?? { messages: [], inbox: null, others: [] };
    boxes.set(owner, box);
    const number = MESSAGE.exec(name)?.groups?.["number"];
    if (number !== undefined) {
      box.messages.push({ path, text, number: slikNumberSchema.parse(Number(number)) });
    } else if (name === "inbox.md") {
      box.inbox = { path, text };
    } else if (!INDEX.test(name)) {
      box.others.push({ path, text });
    }
  }
  return [...boxes.entries()].map(([owner, box]) => ({
    owner: nameWrittenSchema.parse(owner),
    ...box,
  }));
};

/** A file's lines, its final line ending not a line. */
export const linesOf = (text: string): readonly string[] => text.replace(/\n$/u, "").split("\n");

/** Each header's year: the year of the first inbox line naming it, else its box's inbox's earliest date. */
export interface Years {
  readonly of: (writer: NameWritten, number: SlikNumber) => number | null;
}

const yearIn = (date: string): number => Number(date.slice(0, 4));

/** The years of every box's headers, from every box's inbox. */
export const yearsOf = (boxes: readonly BoxAt[]): Years => {
  const read = new Map<string, number>();
  const earliest = new Map<string, string>();
  for (const { owner, inbox } of boxes) {
    for (const line of inbox === null ? [] : linesOf(inbox.text)) {
      const seen = readInboxLine(line);
      if (seen.kind !== "line" || seen.when === null) continue;
      const { date } = seen.when;
      const first = earliest.get(owner);
      if (first === undefined || date < first) earliest.set(owner, date);
      for (const { writer, number } of seen.named) {
        const key = `${writer}/${String(number)}`;
        if (!read.has(key)) read.set(key, yearIn(date));
      }
    }
  }
  return {
    of: (writer, number) => {
      const first = earliest.get(writer);
      return (
        read.get(`${writer}/${String(number)}`) ?? (first === undefined ? null : yearIn(first))
      );
    },
  };
};
