import { realClock } from "dalbo-facts";
import { takenLocks, UNNAMED } from "dalbo-facts/shared-test";

/** Times told to a list, with Node's clock: a clock too, for those given one in the timing's place till the build. */
export const timed = () => {
  const { times, told } = takenLocks();
  return { timing: { ...realClock, clock: realClock, times, naming: UNNAMED }, told };
};
export type Timed = ReturnType<typeof timed>["timing"];
