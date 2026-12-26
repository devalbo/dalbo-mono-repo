import { createInterface } from "node:readline";
import { endLeft } from "#src/inTests/endsWithSuite.ts";

/** Ends the programs a suite started and is no longer there to end: `endsWithSuite` starts it, and tells it of each on its stdin. */
await endLeft(createInterface({ input: process.stdin }), (pid) => {
  process.kill(pid, "SIGKILL");
});
