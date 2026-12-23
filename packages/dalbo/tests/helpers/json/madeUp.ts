import { idOf } from "../idOf.ts";
import { rawRowOf } from "../kindRows.ts";
import { fileTextSchema } from "../../../src/facts/basics/paths.ts";
import {
  type PagePath,
  pagePathSchema,
  type PageMade,
  type PageRow,
  type PagesOfRows,
} from "../../../src/facts/json/pages/pagesOfRows.ts";
import { jsonStorageOf, type PagesGiven, pagePortsOf } from "./jsonStores.ts";
import { everyPageOf, renderingOf } from "./rendering.ts";

/**
 * Two kinds of page made up for the JSON store's own tests (slice-031b): one a slice, and one a message, which
 * `sliksPages` turns off. Each says the rows it's made from, so a page from older rows reads differently.
 */

/** The line a made-up page begins with, which the write check asks of a file there. */
export const MADE_UP_LINE = "Made up for a test, never by hand.";

export const slicePage = (slice: string): PagePath =>
  pagePathSchema.parse(`slices/${slice}/slice.md`);
export const messagePage = (writer: string, number: number): PagePath =>
  pagePathSchema.parse(`sliks/by-${writer}/msg-${String(number)}.md`);

/** A fact as the store holds it: who wrote it, and its id. */
const held = (type: string, fact: Readonly<Record<string, unknown>>, author: string): PageRow => {
  const typed = { ...fact, type };
  return { ...typed, id: idOf(typed, author), author };
};
const message = (number: number): PageRow =>
  held(
    "slikWritten",
    rawRowOf("slikWritten", { writtenByAgent: "cl-vk7", slikNumber: number }),
    "cl-vk7",
  );
const slice = (fields: Readonly<Record<string, unknown>>): PageRow =>
  held("sliceAdded", rawRowOf("sliceAdded", fields), "cl-vk7");

export const SLICE_001 = slicePage("slice-001");
export const SLICE_002 = slicePage("slice-002");
export const MESSAGE_1 = messagePage("cl-vk7", 1);
export const MESSAGE_6 = messagePage("cl-vk7", 6);

/** Rows that make those four pages, a page each. */
export const MADE_UP_ROWS: readonly PageRow[] = [
  slice({ sliceId: "slice-001" }),
  slice({ sliceId: "slice-002" }),
  message(1),
  message(6),
];

/** The page a row is on, if it's on one. */
const pageOf = (row: PageRow): readonly PagePath[] => {
  if (row["type"] === "slikWritten")
    return [messagePage(String(row["writtenByAgent"]), Number(row["slikNumber"]))];
  return typeof row["sliceId"] === "string" ? [slicePage(row["sliceId"])] : [];
};

const madeFrom = (rows: readonly PageRow[]): readonly PageMade[] => {
  const lines = new Map<PagePath, string>();
  for (const row of rows) {
    for (const page of pageOf(row)) {
      const line = `${String(row["type"])} ${String(row["id"])}\n`;
      lines.set(page, `${lines.get(page) ?? `${MADE_UP_LINE}\n`}${line}`);
    }
  }
  return [...lines]
    .toSorted(([a], [b]) => (a < b ? -1 : 1))
    .map(([page, text]) => ({ page, text: fileTextSchema.parse(text) }));
};

const flagged = (page: PagePath): boolean => page.startsWith("sliks/");

export const MADE_UP: PagesOfRows = {
  touched: (rows) => [...new Set(rows.flatMap((row) => pageOf(row)))],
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

/** The made-up pages, and `sliksPages` as said. */
export const madeUp = (sliksPages = true): PagesGiven => ({
  pages: MADE_UP,
  flags: () => () => Promise.resolve({ sliksPages }),
});
export const jsonStorage = (sliksPages = true) => jsonStorageOf(madeUp(sliksPages));
export const pagePortsOver = pagePortsOf(madeUp());
export const renderingOver = renderingOf(pagePortsOver);
export const everyPageOver = everyPageOf(renderingOver);
