import type { DalboFacts, FactOf } from "#src/schema.ts";
import type { RawFields } from "./rawFields.ts";

/** `fact` with `fields` over it that its kind's schema refuses, still typed as the fact, so a store can be given it. */
export const brokenBy = <F extends FactOf<DalboFacts>, B extends RawFields>(
  fact: F,
  fields: B,
): F & B => ({ ...fact, ...fields });
