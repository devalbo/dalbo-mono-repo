import { timestampSchema } from "dalbo-facts";
import { type ChecksOutside } from "#src/commands/check/checkPorts.ts";
import { runStart } from "./checksTold.ts";

/** What `dalbo check` has outside it, stood in for (slice-003a4): it starts nothing, unless a test says what it starts. */
export const checksStoodIn = (more: Partial<ChecksOutside>): ChecksOutside => ({
  starts: () => Promise.reject(new Error("the fake starts no checks")),
  adds: () => Promise.reject(new Error("the fake keeps no log")),
  clears: () => Promise.resolve(),
  waits: () => Promise.withResolvers<void>().promise,
  newRun: () => runStart().run,
  computer: () => ({ loadAtStart: null, coreCount: null }),
  bootedAt: () => timestampSchema.parse("2026-12-27T00:00:00.000Z"),
  typedIn: null,
  runFor: null,
  ...more,
});
