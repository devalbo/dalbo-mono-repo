import { createIdFromString } from "@evolu/common";
import { canonicalJson } from "../../src/facts/factId.ts";
import { type FactId, factIdSchema } from "../../src/facts/schema.ts";

/**
 * A fact's id, at once, for a test to seed rows by or name one: Evolu's `createIdFromString` over
 * its canonical JSON with its author (slice-003a2a, Design 3), which `factId` gives by Web Crypto,
 * async. Held equal to it by `tests/unit/facts/factId.test.ts`, so a test that names an id names
 * dalbo's.
 */
export const idOf = (fact: object, author: string | null): FactId =>
  factIdSchema.parse(createIdFromString(canonicalJson({ ...fact, author })));

/** A version-1 fact's id, at once, as `versionOneIdOf` gives it: without its author. */
export const v1IdOf = (fact: object): FactId =>
  factIdSchema.parse(createIdFromString(canonicalJson(fact)));
