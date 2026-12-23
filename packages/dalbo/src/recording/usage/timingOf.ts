import type { LockTiming } from "../../facts/basics/lockTiming.ts";
import type { FactsTimed } from "./lockTimings.contract.ts";

/** What `factsOver` is given, as what times a lock: its clock and its times, together. */
export const timingOf = ({
  clock,
  lockTimes,
}: Pick<FactsTimed, "clock" | "lockTimes">): LockTiming => ({ clock, times: lockTimes });
