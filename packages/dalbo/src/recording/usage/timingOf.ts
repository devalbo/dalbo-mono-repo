import type { LockTiming } from "dalbo-facts";
import type { FactsTimed } from "./lockTimings.contract.ts";

/** What `factsOver` is given, as what times a lock: its clock, its times, who has it and what times its parts, together. */
export const timingOf = ({
  clock,
  lockTimes,
  naming,
  part,
}: Pick<FactsTimed, "clock" | "lockTimes" | "naming" | "part">): LockTiming => ({
  clock,
  times: lockTimes,
  naming,
  part,
});
