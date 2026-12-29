import { type DalboFacts, FACTS } from "dalbo-facts";
import {
  DALBO_EVOLU,
  EVOLU_TABLES,
  type EvoluCopiedBy,
  type EvoluSchema,
  evoluTableOf,
  evoluUnsynced,
} from "dalbo-store-evolu";
import type { EvoluKeepings } from "#src/facts/layout/keeping.ts";
import { OLD_ANSWERS, OLD_WRITTEN } from "#src/facts/migrating/rewrite.ts";
import { VERSION_ONE } from "#src/facts/migrating/readOld.ts";

/** Evolu's store as each part of dalbo is given it (slice-062b, Design 7): the tables it may meet are given as it's made. */

/**
 * An older dalbo's tables beside this one's, for `facts migrate` alone. Evolu never drops a table or a column, and goes by the ones a database was first
 * opened with in a process, so it's opened with both from the start (slice-012c, R8).
 */
export const OLDER_TABLES = {
  ...EVOLU_TABLES,
  slikWritten: evoluTableOf(OLD_WRITTEN),
  slikAnswers: evoluTableOf(OLD_ANSWERS),
};
const OLDER_EVOLU: EvoluSchema<DalboFacts> = { facts: FACTS, tables: OLDER_TABLES };

/** Version 1's, its three tables alone and its ids made without the author: opened with today's too, a store that's only to be read would gain them. */
export const V1_EVOLU: EvoluSchema<typeof VERSION_ONE.facts> = {
  ...VERSION_ONE,
  tables: {
    slice: evoluTableOf(VERSION_ONE.facts.slice),
    sliceUpdate: evoluTableOf(VERSION_ONE.facts.sliceUpdate),
    sliceStarted: evoluTableOf(VERSION_ONE.facts.sliceStarted),
  },
};

export const evoluKeepingsBy = (given: EvoluCopiedBy): EvoluKeepings => ({
  evoluIn: evoluUnsynced(DALBO_EVOLU, given),
  olderEvoluIn: evoluUnsynced(OLDER_EVOLU, given),
  versionOneIn: evoluUnsynced(V1_EVOLU, given),
});
