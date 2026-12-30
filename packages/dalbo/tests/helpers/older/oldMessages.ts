import type { z } from "zod";
import { blobSchema, type FactId, type OldRow, factIdSchema, agentSchema } from "dalbo-facts";
import { migrationNameSchema } from "dalbo-store-interface";
import { rawRowOf } from "dalbo-facts/shared-test";

/** An older dalbo's rows, for the tests that bring them up (slice-012c, R8); today's are `kindRowsFilled.ts`. */

export const VK7 = agentSchema.parse("cl-vk7");
export const ALBO1 = agentSchema.parse("cl-albo1");
/** Who rewrites the old rows in the stores' tests, a runner of no row's. */
export const REWRITER = {
  runner: agentSchema.parse("cl-ops1"),
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};
/** An old row's id, by its letter: one Evolu takes too, its last character `A`. */
export const oldIdOf = (letter: z.input<typeof factIdSchema>) =>
  factIdSchema.parse(`${letter.repeat(21)}A`);
/** When each was written, by its place among them: a minute apart. */
const AT = {
  1: "2026-12-13T10:01:00.000Z",
  2: "2026-12-13T10:02:00.000Z",
  3: "2026-12-13T10:03:00.000Z",
  4: "2026-12-13T10:04:00.000Z",
  5: "2026-12-13T10:05:00.000Z",
};
/** The message of this number, written in the minute of it. */
const written = (slikNumber: 1 | 2, replacesSlikId: FactId | null) =>
  rawRowOf("slikWritten", { slikNumber, replacesSlikId, atTime: AT[slikNumber] });

/**
 * An older dalbo's messages (slice-012c, R8): one, its replacement, seen, answered, and the
 * replacement accepted, by two authors; the rows every store's rewrite is tested on.
 */
export const OLD_MESSAGES: readonly OldRow[] = [
  { type: "slikWritten", id: oldIdOf("A"), author: VK7, fields: written(1, null) },
  { type: "slikWritten", id: oldIdOf("B"), author: VK7, fields: written(2, oldIdOf("A")) },
  {
    type: "slikSeen",
    id: oldIdOf("C"),
    author: ALBO1,
    fields: rawRowOf("slikSeen", { slikId: oldIdOf("B"), atTime: AT[3] }),
  },
  {
    type: "slikAnswers",
    id: oldIdOf("D"),
    author: ALBO1,
    fields: { atTime: AT[4], slikId: oldIdOf("A"), answersSlikId: oldIdOf("B") },
  },
  {
    type: "rowLabelled",
    id: oldIdOf("E"),
    author: ALBO1,
    fields: {
      ...rawRowOf("rowLabelled", {}),
      atTime: AT[5],
      aboutKind: "slikWritten",
      aboutId: oldIdOf("B"),
    },
  },
];
