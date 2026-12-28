import { type Agent, agentSchema, type MeasureValue, measureValueSchema } from "dalbo-facts";
import type { PageRow } from "../../src/pages/pagesOfRows.ts";
import { idOf, rawRowOf } from "dalbo-facts/shared-test";

/** A message to no one, so it makes its own page and no other. */
const message = (writer: Agent, number: MeasureValue): PageRow => {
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
const upTo = <T>(count: MeasureValue, make: (n: MeasureValue) => T): readonly T[] =>
  Array.from({ length: count }, (_, at) => make(measureValueSchema.parse(at + 1)));

/**
 * Rows that make `pages` pages in each of `folders` folders, the same each time (slice-033b): `cl-many-1` on, each with
 * messages 1 to `pages`.
 */
export const manyPages = (folders: MeasureValue, pages: MeasureValue): readonly PageRow[] =>
  upTo(folders, (folder) => {
    const writer = agentSchema.parse(`cl-many-${String(folder)}`);
    return upTo(pages, (n) => message(writer, n));
  }).flat();
