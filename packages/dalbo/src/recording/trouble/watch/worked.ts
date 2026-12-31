import { durationMsSchema } from "dalbo-facts";
import { timeIn } from "#src/recording/trouble/steps.ts";
import type { Mostly, Stretch, Worked } from "#src/recording/trouble/trouble.contract.ts";
import type { CameTo, Counters } from "./troublePorts.ts";

/** Whether a command was at work or waiting, by what it had of the computer beside the time it took (slice-033d3, Designs 2 and 3). */

/** `now`, its processor time less what the process had had `before` the command began: another's, run before it in the same process. */
export const countersSince = (now: Counters, before: Counters["processorMs"]): Counters => ({
  ...now,
  processorMs: durationMsSchema.parse(Math.max(0, now.processorMs - before)),
});

/** What a command waited for, a lock it hasn't got yet too, and its steps. */
export interface WaitedFor extends Pick<CameTo, "steps"> {
  readonly waits: readonly Stretch[];
}

/** Its time by where it went: its own is in neither of the others. */
interface Went extends Pick<Worked, "processorMs" | "inProgramsMs"> {
  readonly forLocksMs: Worked["processorMs"];
  readonly ownMs: Worked["processorMs"];
}

const mostlyOf = ({ processorMs, inProgramsMs, forLocksMs, ownMs }: Went): Mostly => {
  if (forLocksMs > ownMs && forLocksMs >= inProgramsMs) return "lock";
  if (inProgramsMs > ownMs) return "program";
  return processorMs * 2 >= ownMs ? "at-work" : "kept-waiting";
};

export const workedOf = (
  whole: Stretch,
  { waits, steps }: WaitedFor,
  counters: Counters,
): Worked => {
  const programs = steps.filter(({ kind }) => kind === "program");
  const elsewhere = timeIn(whole, [...waits, ...programs]);
  const inProgramsMs = timeIn(whole, programs);
  const went: Went = {
    processorMs: counters.processorMs,
    inProgramsMs,
    forLocksMs: timeIn(whole, waits),
    ownMs: durationMsSchema.parse(Math.max(0, Math.floor(whole.to - whole.from) - elsewhere)),
  };
  return { ...counters, inProgramsMs, mostly: mostlyOf(went) };
};
