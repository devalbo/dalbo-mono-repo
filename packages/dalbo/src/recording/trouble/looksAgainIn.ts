import { durationMsSchema } from "dalbo-facts";
import type { LooksAgainIn } from "./trouble.contract.ts";

/** How long till a command's own time is worth looking at again: nothing to look for where it has no longest, or once it's past. */
export const looksAgainIn: LooksAgainIn = (longest, ownSoFar) =>
  longest.is === "none" || ownSoFar >= longest.ownMs
    ? null
    : durationMsSchema.parse(longest.ownMs - ownSoFar);
