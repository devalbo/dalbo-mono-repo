import { type Agent, agentSchema, type DalboFacts, type FactStore } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { factsOver } from "#src/adapters/facts.ts";
import { parityOver } from "#src/adapters/opening/parity.ts";
import { type ParityGap, StoreParityError } from "#src/facts/parity/gaps.ts";
import type { FreshStores } from "#tests/helpers/sets/parityStores.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";
import { factsGiven, UNHELD } from "#shared-test/opening.ts";

/** The parity store opened over real stores, and the gaps it finds, for its tests. */

export const AGENT_A = agentSchema.parse("agent-a");

/** `stores` opened as a command does, by `author`: nothing listens at the relay, so each database keeps its own writes. */
export const openAs =
  (stores: FreshStores) =>
  async (author: Agent): Promise<FactStore<DalboFacts>> => {
    const judged = await judgedAt(stores.folder);
    return parityOver(factsOver(factsGiven())).open(judged, {
      kind: "parity",
      author,
      relay: NO_RELAY,
      ...UNHELD,
    });
  };

/** The gaps a list throws, as type, slice, id and where each is missing. */
export const gapsOf = async (
  store: FactStore<DalboFacts>,
): Promise<readonly Pick<ParityGap, "type" | "id" | "missingFrom">[]> => {
  try {
    await store.list("sliceAdded");
  } catch (error) {
    if (error instanceof StoreParityError) {
      return error.gaps.map(({ type, id, missingFrom }) => ({ type, id, missingFrom }));
    }
    throw error;
  }
  return [];
};
