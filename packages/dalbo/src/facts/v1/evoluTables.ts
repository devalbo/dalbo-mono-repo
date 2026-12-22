import { evoluTableOf, type EvoluTables } from "../evolu/evoluTables.ts";
import { V1_FACTS, type V1Facts } from "./schemas.ts";

/** Version 1's facts as Evolu kept them (slice-003a2a, implementation 11), frozen. */
export const V1_EVOLU_TABLES = {
  slice: evoluTableOf(V1_FACTS.slice),
  sliceUpdate: evoluTableOf(V1_FACTS.sliceUpdate),
  sliceStarted: evoluTableOf(V1_FACTS.sliceStarted),
} as const satisfies EvoluTables<V1Facts>;
