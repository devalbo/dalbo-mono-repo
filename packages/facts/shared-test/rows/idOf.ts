import { createIdFromString } from "@evolu/common";
import type { z } from "zod";
import type { JsonFields } from "#src/basics/fieldValue.ts";
import type { RowGiven } from "#src/basics/rowRefused.ts";
import type { agentSchema } from "#src/sliceSchema.ts";
import { canonicalJson, type IdOf } from "#src/factId.ts";
import { type FactId, factIdSchema } from "#src/schema.ts";

/**
 * A fact's id, at once, for a test to seed rows by or name one: Evolu's `createIdFromString` over
 * its canonical JSON with its author (slice-003a2a, Design 3), which `factId` gives by Web Crypto,
 * async. Held equal to it by `tests/unit/facts/factId.test.ts`, so a test that names an id names
 * dalbo's.
 */
export const idOf = (fact: JsonFields, author: z.input<typeof agentSchema> | null): FactId =>
  factIdSchema.parse(createIdFromString(canonicalJson({ ...fact, author })));

/** A version-1 fact's id, worked out version 1's way: its type and fields, without its author (slice-003a2a, implementation 11). */
export const v1IdOf = (fact: RowGiven): FactId =>
  factIdSchema.parse(createIdFromString(canonicalJson(fact)));

/** The same, as a store's version gives how its ids are made. */
export const versionOneIdOf: IdOf = (fact) => Promise.resolve(v1IdOf(fact));
