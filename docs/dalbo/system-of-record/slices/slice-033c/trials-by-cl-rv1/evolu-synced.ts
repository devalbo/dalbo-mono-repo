// A relay of the trial's own, the scratch copy's authors opened on it till each holds every row; then stopped.
import { join } from "node:path";
import { agentSchema, realClock, STORE_FILES } from "dalbo-facts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore, startRelay } from "dalbo-store-evolu";
const S = process.argv[2] as string,
  folder = evoluFolderSchema.parse(join(S, "store", STORE_FILES.evolu));
const relay = await startRelay(join(S, "relay") as any, 0 as any);
const authors = ["cl-w1", "cl-w2", "cl-w3", "cl-w4", "cl-w5", "cl-w6"].map((a) =>
  agentSchema.parse(a),
);
const t = performance.now(),
  say = (...w: any[]) => console.log(((performance.now() - t) / 1000).toFixed(1), "s", ...w);
for (const round of [1, 2])
  for (const author of authors) {
    const s = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author,
      relay: relay.address,
      clock: realClock,
      running: () => Promise.resolve(true),
      syncWaitMs: 100_000,
    });
    let n = (await s.idsOf("rowLabelled")).size;
    say(round, author, n);
    await s[Symbol.asyncDispose]();
  }
await relay.stop();
process.exit(0);
