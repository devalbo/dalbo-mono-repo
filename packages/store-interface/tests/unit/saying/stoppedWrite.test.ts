import { metSchema, noteNameSchema, noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

/** A write's note, and what's met of one: the contract's own examples (slice-062g). */

const ROW = { type: "sliceAdded", id: "14a-evJl0Kz9OiZcZLOoZg", author: "devalbo" };
const GOING = {
  is: "going",
  format: 1,
  name: "20261229t161900-3f9ab2c1",
  command: "slice add",
  by: "devalbo",
  at: "2026-12-29T16:19:00.000Z",
  process: 4242,
  dalbo: "6aed73c1394adde261e31c73e397e38067268b0b",
  rows: [ROW],
  into: ["jsonl-fs", "evolu", "sqlite"],
};
const ENDED = { ...GOING, is: "ended", lacking: [{ row: ROW, notIn: "evolu" }] };
const FINISHED = { ...GOING, is: "finished" };

describe("a write's note", () => {
  it.each([
    { what: "of one under way", schema: noteSchema, given: GOING },
    {
      what: "with an old row that's nobody's",
      schema: noteSchema,
      given: { ...GOING, rows: [{ ...ROW, author: null }] },
    },
    { what: "of one that waits for its author", schema: noteSchema, given: ENDED },
    { what: "of one that somebody else finished", schema: noteSchema, given: FINISHED },
    { what: "by its name", schema: noteNameSchema, given: GOING.name },
    { what: "met, and finished", schema: metSchema, given: { is: "finished", note: GOING } },
    { what: "met again", schema: metSchema, given: { is: "was-finished", note: FINISHED } },
  ])("can be $what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.parse(given)).toStrictEqual(given);
  });

  it.each([
    { what: "of a later form", schema: noteSchema, given: { ...GOING, format: 2 } },
    { what: "of no rows", schema: noteSchema, given: { ...GOING, rows: [] } },
    { what: "for one store alone", schema: noteSchema, given: { ...GOING, into: ["sqlite"] } },
    { what: "ended, and lacking nothing", schema: noteSchema, given: { ...ENDED, lacking: [] } },
    { what: "by a path", schema: noteNameSchema, given: "../../elsewhere" },
    { what: "met, with none", schema: metSchema, given: { is: "finished" } },
  ])("is never $what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.safeParse(given).success).toBe(false);
  });
});
