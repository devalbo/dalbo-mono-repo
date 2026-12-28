import { join } from "node:path";
import { agentSchema, realClock, STORE_FILES } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore, otherAuthorsIn } from "dalbo-store-evolu";
const folder = evoluFolderSchema.parse(join(process.argv[2] as string, "store", STORE_FILES.evolu)),
  me = agentSchema.parse("cl-w1");
const KINDS = [
  "slikWritten",
  "slikAddressedTo",
  "slikSeen",
  "slikRelatesTo",
  "rowLabelled",
] as const;
const own = await openEvoluStore(DALBO_EVOLU, {
  folder,
  author: me,
  relay: NO_RELAY,
  clock: realClock,
  running: () => Promise.resolve(true),
  syncWaitMs: 200,
});
const others = otherAuthorsIn(folder, me);
const all: [string, any][] = [["cl-w1", own]];
for (const a of await others.now()) all.push([a, await others.opened(a)]);
for (const [name, s] of all) {
  const t = performance.now();
  const n: number[] = [];
  for (const k of KINDS) n.push((await s.idsOf(k)).size);
  console.log(name, n.join(" "), (performance.now() - t).toFixed(1), "ms");
}
process.exit(0);
