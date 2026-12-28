import { describe, expect, it } from "vitest";
import { changed, changedSchema } from "../../../../src/sliks/queries/changed.ts";
import {
  newSliks,
  newSliksSchema,
  owed,
  owedSchema,
  receipts,
  receiptsSchema,
} from "../../../../src/sliks/queries/sliks.ts";
import { sliceRowsOf, ownerSaid, state } from "./sliceRows.ts";
import { labelled, message, relates, rowsOf, RV1, seen, VK7, request } from "./sliksRows.ts";
import { toldFrom } from "./told.ts";

/**
 * Each query's structure (slice-012d, Design 9; IF-01): what it gives is what its zod schema reads,
 * field for field, so it can be written out and read back.
 */

const SLIKS = rowsOf(
  request("A", "cl-vk7", 1, 1, ["cl-rv1"]),
  seen("A", "cl-rv1", 2),
  labelled("A", "cl-rv1", "questioned", "which one?", 3),
  message("B", "cl-rv1", 1, 4, ["cl-vk7"]),
  relates("B", "A", "re", 4),
  request("C", "cl-vk7", 2, 5, ["cl-rv1"]),
  request("D", "cl-vk7", 3, 6, ["cl-rv1"]),
  relates("D", "C", "supersedes", 6),
  seen("D", "cl-rv1", 7),
);

describe("each query's structure under its schema (IF-01)", () => {
  it.each([
    ["newSliks", newSliksSchema, () => newSliks(SLIKS, RV1)],
    ["owed", owedSchema, () => owed(SLIKS, RV1)],
    ["receipts", receiptsSchema, () => receipts(SLIKS, VK7, toldFrom(null))],
    [
      "changed",
      changedSchema,
      () =>
        changed(
          sliceRowsOf(
            ownerSaid("slice-007", "cl-vk7", 1, { by: "devalbo", note: "yours" }),
            state("slice-007", "building", 2),
          ),
          VK7,
          toldFrom(null),
        ),
    ],
    // as const: each row keeps its own schema beside its own query, where a list type would mix them
  ] as const)("%s gives what its schema reads back, and gives some", (_name, schema, query) => {
    // Act
    const given = query();

    // Assert
    expect(given.length).toBeGreaterThan(0);
    expect(schema.parse(JSON.parse(JSON.stringify(given)))).toEqual(given);
  });
});
