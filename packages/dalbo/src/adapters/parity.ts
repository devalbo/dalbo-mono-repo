import { devParityStore } from "../facts/devParityStore.ts";
import type { Facts } from "./ports.ts";
import { JSONL_FS } from "../facts/storeWhere.ts";

/**
 * `facts` with `parity` opened over them (slice-002a2, Design 1), as `DevParityStore` over the
 * stores the judged config holds, two or three (slice-003a3, Design 5): the JSON store, at the root
 * judged, under the hold given; SQLite, for its held write (`openSqlite`, slice-003a1); Evolu, as
 * `openEvolu` gives it, every author's database read together (slice-030), with no lock of its own:
 * the order here is the lock's (slice-033, C1). Opened over `facts` rather than inside it, so `DALBO_TIMINGS` times each store apart,
 * and the tests' stores in memory make parity the same way.
 */
export const parityOver = (facts: Facts): Facts => ({
  ...facts,
  open: async (judged, choice) => {
    if (choice.kind !== "parity") {
      return facts.open(judged, choice);
    }
    const { holds } = judged;
    // One that fails to open closes those opened before it, in the reverse of opening (slice-033).
    await using opened = new AsyncDisposableStack();
    // The JSON store first: the one whose opening can be refused, a journal replayed as it opens.
    const json = holds.includes(JSONL_FS) ? opened.use(await facts.openJson(judged, choice)) : null;
    const sqlite = holds.includes("sqlite")
      ? opened.use(await facts.openSqlite(judged, choice.author))
      : null;
    const evolu = holds.includes("evolu")
      ? opened.use(await facts.openEvolu(judged, choice))
      : null;
    // All open: they're the parity store's to close now.
    opened.move();
    return devParityStore({ sqlite, evolu, json });
  },
});
