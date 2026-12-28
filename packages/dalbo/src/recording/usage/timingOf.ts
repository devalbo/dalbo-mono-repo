import type { LockTiming } from "dalbo-facts";
import type { FactsTimed } from "./lockTimings.contract.ts";

/** What `factsOver` is given, as what times a lock: its clock, its times and who has it, together. */
export const timingOf = ({
  clock,
  lockTimes,
  naming,
}: Pick<FactsTimed, "clock" | "lockTimes" | "naming">): LockTiming => ({
  clock,
  times: lockTimes,
  naming,
});
