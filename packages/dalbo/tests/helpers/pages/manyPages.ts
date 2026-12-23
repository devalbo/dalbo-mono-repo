import type { MeasureValue } from "../../../src/facts/kinds/brands.ts";
import type { PageRow } from "../../../src/facts/json/pages/pagesOfRows.ts";
import { idOf } from "../idOf.ts";
import { rawRowOf } from "../kindRows.ts";

/** A message to no one, so it makes its own page and no other. */
const message = (writer: string, number: number): PageRow => {
  const fact = {
    ...rawRowOf("slikWritten", {
      writtenByAgent: writer,
      slikNumber: number,
      slikText: `message ${String(number)}`,
      atTime: "2026-12-22T10:00:00.000Z",
    }),
    type: "slikWritten",
  };
  return { ...fact, id: idOf(fact, writer), author: writer };
};

/** `count` things, from 1. */
const upTo = <T>(count: MeasureValue, make: (n: number) => T): readonly T[] =>
  Array.from({ length: count }, (_, at) => make(at + 1));

/**
 * Rows that make `pages` pages in each of `folders` folders, the same each time (slice-033b): `cl-many-1` on, each with
 * messages 1 to `pages`.
 */
export const manyPages = (folders: MeasureValue, pages: MeasureValue): readonly PageRow[] =>
  upTo(folders, (folder) => upTo(pages, (n) => message(`cl-many-${String(folder)}`, n))).flat();
