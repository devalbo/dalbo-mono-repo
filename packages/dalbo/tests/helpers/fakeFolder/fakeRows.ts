import {
  type Agent,
  agentSchema,
  type DalboFacts,
  type DatabaseStore,
  type FactId,
  FACTS,
  type Written,
} from "dalbo-facts";
import { memoryStore, type Row } from "dalbo-facts/shared-test";
import type { Facts } from "#src/adapters/folderPorts.ts";
import type { Fake, FakeOptions } from "#tests/helpers/fakeContext.ts";

/** SQLite's rows and Evolu's in memory, opened for an author, or read whole. */

export const inMemory = (): Map<FactId, Row<DalboFacts>> => new Map();

/** A store in memory. */
type Held = ReturnType<typeof memoryStore<DalboFacts>>;
/** Opens one of the two for its author. */
type Opens = (kind: DatabaseStore, author: Agent) => Held;

/** Opens SQLite's rows or Evolu's as a store in memory, the failing one failing as `options` say. */
export const openerOver = (options: FakeOptions, rows: Fake["rows"]): Opens => {
  const refused = { sqlite: 0, evolu: 0 };
  return (kind, author) => {
    const store = memoryStore({ facts: FACTS, rows: rows[kind] }, author, {
      ownRowsOnly: kind === "evolu",
    });
    // A write or a keep of `failAtFact` or more refused, `failTimes` times, or every time.
    const failingOr = <R extends readonly unknown[]>(
      given: R,
      run: (given: R) => Promise<Written>,
    ): Promise<Written> => {
      if (given.length < (options.failAtFact ?? 1)) {
        return run(given);
      }
      refused[kind] += 1;
      return options.failTimes === undefined || refused[kind] <= options.failTimes
        ? Promise.reject(new Error("disk full"))
        : run(given);
    };
    return options.failing === kind
      ? {
          ...store,
          write: (facts: Parameters<typeof store.write>[0]) => failingOr(facts, store.write),
          keep: (kept: Parameters<typeof store.keep>[0]) => failingOr(kept, store.keep),
        }
      : store;
  };
};

/** Whose store it is that only reads. */
const WHOEVER = agentSchema.parse("whoever");

/** Every author's rows are kept together here, so one store reads them all; none of `rowsLostOf`'s. */
export const everyRowOver =
  ({ rowsLostOf }: FakeOptions, rows: Fake["rows"]): Facts["everyRow"] =>
  (_judged, of) =>
    Promise.resolve(
      memoryStore({ facts: FACTS, rows: rowsLostOf === of ? inMemory() : rows[of] }, WHOEVER, {
        ownRowsOnly: false,
      }),
    );
