import { idOf, rawRowOf } from "dalbo-facts/shared-test";
import { type FileText, fileTextSchema } from "dalbo-facts";
import type { z } from "zod";
import {
  type PagePath,
  pagePathSchema,
  type PageMade,
  type PageRow,
  type PagesOfRows,
} from "../../src/pages/pagesOfRows.ts";
import { jsonStorageOf, type PagesGiven, pagePortsOf } from "../../shared-test/jsonStores.ts";
import { everyPageOf, renderingOf } from "../../shared-test/rendering.ts";

/**
 * Three kinds of page made up for the JSON store's own tests (slice-031b): one a slice; one a message; and one of a
 * message's answers, named by the message, which only the rows held can say (cl-rv1/380#2). `messagePages` turns the
 * last two off. Each says the rows it's made from, so a page from older rows reads differently.
 */

/** The line a made-up page begins with, which the write check asks of a file there. */
export const MADE_UP_LINE = "Made up for a test, never by hand.";

/** A part of a made-up page's path, before the path is parsed: a slice, a writer or a number. */
type Part = z.input<typeof pagePathSchema>;

export const slicePage = (slice: Part): PagePath =>
  pagePathSchema.parse(`slices/${slice}/slice.md`);
export const messagePage = (writer: Part, number: Part): PagePath =>
  pagePathSchema.parse(`sliks/by-${writer}/msg-${number}.md`);

/** A fact as the store holds it: who wrote it, and its id. */
const held = (
  type: Parameters<typeof rawRowOf>[0],
  fact: PageRow,
  author: Parameters<typeof idOf>[1],
): PageRow => {
  const typed = { ...fact, type };
  return { ...typed, id: idOf(typed, author), author };
};
const message = (number: 1 | 6): PageRow =>
  held(
    "slikWritten",
    rawRowOf("slikWritten", { writtenByAgent: "cl-vk7", slikNumber: number }),
    "cl-vk7",
  );
/** Message 6 answers message 1. */
const [ONE, SIX] = [message(1), message(6)];
export const ANSWER: PageRow = held(
  "slikRelatesTo",
  rawRowOf("slikRelatesTo", { slikId: SIX["id"], toSlikId: ONE["id"] }),
  "cl-vk7",
);
export const ANSWERS_1 = pagePathSchema.parse("sliks/answers/by-cl-vk7/msg-1.md");
const slice = (fields: Readonly<Parameters<typeof rawRowOf>[1]>): PageRow =>
  held("sliceAdded", rawRowOf("sliceAdded", fields), "cl-vk7");

export const SLICE_001 = slicePage("slice-001");
export const SLICE_002 = slicePage("slice-002");
export const MESSAGE_1 = messagePage("cl-vk7", "1");
export const MESSAGE_6 = messagePage("cl-vk7", "6");

/** Rows that make those four pages, a page each. */
export const MADE_UP_ROWS: readonly PageRow[] = [
  slice({ sliceId: "slice-001" }),
  slice({ sliceId: "slice-002" }),
  ONE,
  SIX,
];

/** The page a row is on, if it's on one: an answer's is named by the message it answers, looked for in `all`. */
const pageOf = (row: PageRow, all: readonly PageRow[]): readonly PagePath[] => {
  if (row["type"] === "slikRelatesTo")
    return all
      .filter(({ id }) => id === row["toSlikId"])
      .map((to) =>
        pagePathSchema.parse(
          `sliks/answers/by-${String(to["writtenByAgent"])}/msg-${String(to["slikNumber"])}.md`,
        ),
      );
  if (row["type"] === "slikWritten")
    return [messagePage(String(row["writtenByAgent"]), String(row["slikNumber"]))];
  return typeof row["sliceId"] === "string" ? [slicePage(row["sliceId"])] : [];
};

const madeFrom = (rows: readonly PageRow[]): readonly PageMade[] => {
  const lines = new Map<PagePath, FileText>();
  for (const row of rows) {
    for (const page of pageOf(row, rows)) {
      const line = `${String(row["type"])} ${String(row["id"])}\n`;
      lines.set(page, fileTextSchema.parse(`${lines.get(page) ?? `${MADE_UP_LINE}\n`}${line}`));
    }
  }
  return [...lines]
    .toSorted(([a], [b]) => (a < b ? -1 : 1))
    .map(([page, text]) => ({ page, text }));
};

const flagged = (page: PagePath): boolean => page.startsWith("sliks/");

const isAnswer = ({ type }: PageRow): boolean => type === "slikRelatesTo";

export const MADE_UP: PagesOfRows = {
  mayTouch: (row) => pageOf(row, [row]).length > 0 || isAnswer(row),
  mayTouchFlagged: ({ type }) => type === "slikWritten" || isAnswer({ type }),
  touched: (rows, all) => [...new Set(rows.flatMap((row) => pageOf(row, all)))],
  of: (rows) => {
    const made = madeFrom(rows);
    return {
      textOf: (page) => made.find((each) => each.page === page)?.text ?? null,
      made: () => made,
    };
  },
  mayWrite: (page, present) =>
    /^(?:slices|sliks)\//u.test(page) && (present === null || present.startsWith(MADE_UP_LINE)),
  flagged,
};

/** The made-up pages' own `made`, as a test asks for it. */
export const pagesMade = (rows: readonly PageRow[]): readonly PageMade[] => MADE_UP.of(rows).made();

/** The made-up pages, and `messagePages` as said. */
export const madeUp = (messagePages = true): PagesGiven => ({
  pages: MADE_UP,
  flags: () => () => Promise.resolve({ messagePages }),
});
export const jsonStorage = (messagePages = true) => jsonStorageOf(madeUp(messagePages));
export const pagePortsOver = pagePortsOf(madeUp());
export const renderingOver = renderingOf(pagePortsOver);
export const everyPageOver = everyPageOf(renderingOver);
