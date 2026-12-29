import { availableParallelism, loadavg, uptime } from "node:os";
import { setTimeout } from "node:timers/promises";
import { durationMsSchema, filePathSchema, runIdSchema, timestampSchema } from "dalbo-facts";
import { type Stoppable, startsChecksOf } from "#src/adapters/node/processes.ts";
import type { EnvValue } from "#src/adapters/ports.ts";
import type { ChecksOutside } from "#src/commands/check/checkPorts.ts";
import { runLoggedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { nodeClearsReports } from "./checkReports.ts";
import { nodeAddsToLog } from "./checkLogs.ts";

/** What `dalbo check` has done outside it, on Node (slice-003a4). */

/** A look at what the program tells costs a read of a small file, and a stage's line is in the log this soon after it's told. */
const LOOK_MS = durationMsSchema.parse(200);
/** A row's id is this many bytes, as every fact's. */
const ID_BYTES = 16;

const [began] = runLoggedSchema.options;
const { runFor: runForSchema } = began.shape;
const computerSchema = began.pick({ loadAtStart: true, coreCount: true });

/**
 * The variables of the shell it was typed in. Every command makes this, so what a run is for is none where it's blank, and never refused:
 * a word nobody but a check reads would stop them all.
 */
export interface ShellSaid {
  readonly typedIn: EnvValue | null;
  readonly runFor: EnvValue | null;
}

/** An id for a run: never one that starts with `-`, since `dalbo runs <run>` would read it as an option (1 in 64 did, slice-041). */
const newRun: ChecksOutside["newRun"] = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(ID_BYTES));
  const id = runIdSchema.parse(Buffer.from(bytes).toString("base64url"));
  return id.startsWith("-") ? newRun() : id;
};

export const checksOutside = (
  stoppable: Stoppable,
  { typedIn, runFor }: ShellSaid,
): ChecksOutside => ({
  starts: startsChecksOf(stoppable),
  adds: nodeAddsToLog,
  clears: nodeClearsReports,
  waits: () => setTimeout(LOOK_MS),
  newRun,
  computer: () =>
    computerSchema.parse({ loadAtStart: loadavg()[0], coreCount: availableParallelism() }),
  bootedAt: () => timestampSchema.parse(new Date(Date.now() - uptime() * 1000).toISOString()),
  typedIn: filePathSchema.nullable().parse(typedIn),
  runFor: runForSchema.safeParse(runFor).data ?? null,
});
