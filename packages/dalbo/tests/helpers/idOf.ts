import { createIdFromString } from "@evolu/common";
import { canonicalJson } from "../../src/facts/factId.ts";
import { type FactId, factIdSchema } from "../../src/facts/schema.ts";

/**
 * A fact's id, at once, for a test to seed rows by or name one: Evolu's `createIdFromString` over
 * its canonical JSON, which `factId` gives by Web Crypto, async. Held equal to it by
 * `tests/unit/facts/factId.test.ts`, so a test that names an id names dalbo's.
 */
export const idOf = (fact: object): FactId =>
  factIdSchema.parse(createIdFromString(canonicalJson(fact)));
