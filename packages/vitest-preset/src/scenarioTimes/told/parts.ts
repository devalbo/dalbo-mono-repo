import { type ShownWords, shownWords } from "dalbo-brands";
import type { Stretch } from "#src/scenarioTimes/scenarioTimes.contract.ts";

/** Each part of a stretch, as it's said to whoever reads the times (slice-031i, Design 2). */
export const PARTS: readonly (readonly [part: keyof Stretch, name: ShownWords])[] = [
  ["starting", shownWords("starting: Node, and our code loaded")],
  ["inStores", shownWords("in the stores")],
  ["ownWork", shownWords("the commands' own work")],
  ["inPrograms", shownWords("in programs, as git")],
  ["waitingForLocks", shownWords("waiting for locks")],
  ["ending", shownWords("ending")],
  ["testsOwn", shownWords("the tests' own")],
  ["notSaid", shownWords("not said, by a command killed or a program that isn't dalbo's")],
  ["notTold", shownWords("not told")],
];
