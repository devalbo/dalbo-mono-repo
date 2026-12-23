import { blobSchema } from "../../../src/facts/kinds/brands.ts";
import { migrationNameSchema } from "../../../src/facts/layout/config.ts";
import type { OldRow } from "../../../src/facts/migrating/rewrite.ts";
import { factIdSchema } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { rawRowOf } from "../kindRows.ts";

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
export const oldIdOf = (letter: string) => factIdSchema.parse(`${letter.repeat(21)}A`);
const at = (minute: number) => `2026-12-13T10:${String(minute).padStart(2, "0")}:00.000Z`;
const written = (number: number, replaces: string | null, minute: number) =>
  rawRowOf("slikWritten", { slikNumber: number, replacesSlikId: replaces, atTime: at(minute) });

/**
 * An older dalbo's messages (slice-012c, R8): one, its replacement, seen, answered, and the
 * replacement accepted, by two authors; the rows every store's rewrite is tested on.
 */
export const OLD_MESSAGES: readonly OldRow[] = [
  { type: "slikWritten", id: oldIdOf("A"), author: VK7, fields: written(1, null, 1) },
  { type: "slikWritten", id: oldIdOf("B"), author: VK7, fields: written(2, oldIdOf("A"), 2) },
  {
    type: "slikSeen",
    id: oldIdOf("C"),
    author: ALBO1,
    fields: rawRowOf("slikSeen", { slikId: oldIdOf("B"), atTime: at(3) }),
  },
  {
    type: "slikAnswers",
    id: oldIdOf("D"),
    author: ALBO1,
    fields: { atTime: at(4), slikId: oldIdOf("A"), answersSlikId: oldIdOf("B") },
  },
  {
    type: "rowLabelled",
    id: oldIdOf("E"),
    author: ALBO1,
    fields: {
      ...rawRowOf("rowLabelled"),
      atTime: at(5),
      aboutKind: "slikWritten",
      aboutId: oldIdOf("B"),
    },
  },
];
