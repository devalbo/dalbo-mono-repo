import { devParityStore } from "../facts/devParityStore.ts";
import type { DalboFacts } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import type { Facts } from "./ports.ts";

/**
 * `facts` with `parity` opened over them (slice-002a2, Design 1): SQLite, the author's own Evolu
 * database on their relay, then every other author's to read only, each through `facts.open`, as
 * `DevParityStore`. Opened over `facts` rather than inside it, so `DALBO_TIMINGS` times each store
 * apart, and the tests' stores in memory make parity the same way.
 */
export const parityOver = (facts: Facts): Facts => ({
  ...facts,
  open: async (folder, choice) => {
    if (choice.kind !== "parity") {
      return facts.open(folder, choice);
    }
    const { author, relay } = choice;
    const sqlite = await facts.open(folder, { kind: "sqlite", author, relay });
    const own = await facts.open(folder, { kind: "evolu", author, relay });
    const others: FactStore<DalboFacts>[] = [];
    for (const other of await facts.authorsIn(folder)) {
      if (other !== author) {
        others.push(await facts.open(folder, { kind: "reader", author: other, relay }));
      }
    }
    return devParityStore({ sqlite, own, others });
  },
});
