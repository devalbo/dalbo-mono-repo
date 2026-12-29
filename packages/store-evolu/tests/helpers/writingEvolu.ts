// Another dalbo's process, writing agent-a's Evolu database in the folder on its argv: one fact, then it says it's ready.
// Then it writes as many at a time as the number after the folder, without pause, till its stdin closes or it's killed.
import { agentSchema, realClock } from "dalbo-facts";
import { NO_RELAY, sliceAddedFact } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "dalbo-store-evolu";

const [top, atATime] = process.argv.slice(2);

/** Each a slice of another name: the same one again is the same fact, and nothing is written. */
const named = { count: 0 };
const another = () => {
  named.count += 1;
  return sliceAddedFact({ sliceName: `slice ${String(named.count)}` });
};

const writingTillClosed = async (): Promise<void> => {
  await using store = await openEvoluStore(DALBO_EVOLU, {
    folder: evoluFolderSchema.parse(top),
    author: agentSchema.parse("agent-a"),
    relay: NO_RELAY,
    clock: realClock,
    running: () => Promise.resolve(true),
  });
  await store.write([another()]);
  process.stdout.write("ready\n");
  const writing = { on: true };
  process.stdin.resume().once("end", () => {
    writing.on = false;
  });
  while (writing.on) await store.write(Array.from({ length: Number(atATime) }, another));
};

await writingTillClosed();
