import { versionOneIdOf } from "dalbo-facts/shared-test";
import { type EvoluSchema, evoluTableOf } from "dalbo-store-evolu";
import { V1_FACTS, type V1Facts } from "./v1Schemas.ts";

/** Version 1's Evolu: its three tables, and its ids made without the author. */
export const V1_EVOLU: EvoluSchema<V1Facts> = {
  facts: V1_FACTS,
  tables: {
    slice: evoluTableOf(V1_FACTS.slice),
    sliceUpdate: evoluTableOf(V1_FACTS.sliceUpdate),
    sliceStarted: evoluTableOf(V1_FACTS.sliceStarted),
  },
  idOf: versionOneIdOf,
};
