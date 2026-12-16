import { devParityStore } from "../facts/devParityStore.ts";
import type { JudgedStore } from "../facts/layout/version.ts";
import type { DalboFacts } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import type { Facts, StoreChoice } from "./ports.ts";
import { JSONL_FS } from "../facts/storeWhere.ts";

/** The author's own Evolu database on their relay, then every other author's to read only. */
const evolusIn = async (
  facts: Facts,
  judged: JudgedStore,
  { author, relay }: StoreChoice,
): Promise<readonly [FactStore<DalboFacts>, ...FactStore<DalboFacts>[]]> => {
  const own = await facts.open(judged, { kind: "evolu", author, relay, held: null });
  const others: FactStore<DalboFacts>[] = [];
  for (const other of await facts.authorsIn(judged)) {
    if (other !== author) {
      others.push(await facts.open(judged, { kind: "reader", author: other, relay, held: null }));
    }
  }
  return [own, ...others];
};

/**
 * `facts` with `parity` opened over them (slice-002a2, Design 1), as `DevParityStore` over the
 * stores the judged config holds, two or three (slice-003a3, Design 5): the JSON store, at the root
 * judged, under the hold given; SQLite, for its held write (`openSqlite`, slice-003a1); Evolu's
 * databases. Opened over `facts` rather than inside it, so `DALBO_TIMINGS` times each store apart,
 * and the tests' stores in memory make parity the same way.
 */
export const parityOver = (facts: Facts): Facts => ({
  ...facts,
  open: async (judged, choice) => {
    if (choice.kind !== "parity") {
      return facts.open(judged, choice);
    }
    const { holds } = judged;
    // The JSON store first: the one whose opening can be refused, a journal replayed as it opens.
    const json = holds.includes(JSONL_FS) ? await facts.openJson(judged, choice) : null;
    const sqlite = holds.includes("sqlite") ? await facts.openSqlite(judged, choice.author) : null;
    const [own = null, ...others] = holds.includes("evolu")
      ? await evolusIn(facts, judged, choice)
      : [];
    return devParityStore({ sqlite, own, others, json });
  },
});
