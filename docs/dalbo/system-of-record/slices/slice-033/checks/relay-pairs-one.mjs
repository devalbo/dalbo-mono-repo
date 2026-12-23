// run by relay-pairs.mjs (cl-vk7, 2026-12-22)
// One author's write on Evolu alone: the store opened, then its write under the folder's lock, as slice-033's C1 has a command do.
import { join } from "node:path";
const [pkg, folder, author, relay, n, at] = process.argv.slice(2);
const imp = (p) => import(join(pkg, p));
const { openEvoluStore, DALBO_EVOLU } = await imp("src/facts/evoluStore.ts");
const { holdingLock } = await imp("src/facts/layout/lock.ts");
const { sliceAddedFact } = await imp("tests/helpers/sliceFacts.ts");
const { nodeClock } = await imp("src/adapters/node/lock.ts");
const { nodeProcesses } = await imp("src/adapters/node.ts");
const { TEN_SECONDS } = await imp("src/facts/lockWait.ts");
const fact = sliceAddedFact({ sliceName: `row ${n}` });
while (Date.now() < Number(at));
let step = "open";
try {
  const s = await openEvoluStore(DALBO_EVOLU, {
    folder: join(folder, "dalbo-db-evolu"),
    author,
    relay,
    clock: nodeClock,
    running: nodeProcesses.running,
  });
  step = "write";
  await holdingLock(
    folder,
    async () => {
      await s.write([fact]);
    },
    TEN_SECONDS,
  );
  step = "close";
  await s[Symbol.asyncDispose]();
  step = "ok";
} catch (e) {
  const c = e.cause ?? e;
  step += `: ${e.name}: ${String(e.message).slice(0, 80)} ${c === e ? "" : String(c.message ?? c).slice(0, 80)}`;
}
console.log(step);
process.exit(0);
