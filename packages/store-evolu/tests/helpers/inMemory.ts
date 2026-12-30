import { type Agent, type DalboFacts, type FactId, FACTS } from "dalbo-facts";
import { memoryStore, type Row } from "dalbo-facts/shared-test";
import type { EvoluDatabase } from "dalbo-store-evolu";
import { EVOLU_SAYS } from "#src/faults/says.ts";

/** An author's own database, in memory: what only they have written, before any sync. */
export const databaseInMemory = (author: Agent): EvoluDatabase<DalboFacts> => ({
  ...memoryStore(FACTS, new Map<FactId, Row<DalboFacts>>(), author),
  ...EVOLU_SAYS,
  neverTakes: () => null,
});
