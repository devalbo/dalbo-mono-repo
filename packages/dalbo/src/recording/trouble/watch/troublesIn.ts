import type { DurationMs } from "dalbo-facts";
import { durationMsSchema } from "dalbo-facts";
import type { Hold, Trouble } from "#src/recording/trouble/trouble.contract.ts";
import type { CameTo, Limits } from "./troublePorts.ts";

/** What was wrong with a run, by what it came to (slice-033d, Design 3). */

/** A run, by its waits, its holds, and its own time. */
interface Came extends Pick<CameTo, "waits"> {
  readonly holds: readonly Hold[];
  readonly ownMs: DurationMs;
}

/** One refused, but the pages', whose lock leaves them to the next; or one had after long. */
const ofWait = (
  { wait, refused }: CameTo["waits"][number],
  { waitMs }: Limits,
): readonly Trouble[] => {
  const { lock, waitedMs: ms } = wait;
  if (refused && lock !== "pages") return [{ is: "lock-refused", lock }];
  return ms > waitMs ? [{ is: "waited-long", lock, ms }] : [];
};

/** One over its time, less what was waited in it for another lock. */
const ofHold = (
  { lock, since, ms: whole, waitedInsideMs }: Hold,
  { longest }: Limits,
): readonly Trouble[] => {
  const ms = durationMsSchema.parse(Math.max(0, whole - waitedInsideMs));
  return ms > longest.holdMs ? [{ is: "held-too-long", lock, ms, since }] : [];
};

const ofOwn = ({ ownMs }: Came, { longest }: Limits): readonly Trouble[] =>
  longest.is === "ms" && ownMs >= longest.ownMs ? [{ is: "too-slow", ownMs }] : [];

export const troublesIn = (came: Came, limits: Limits): readonly Trouble[] => [
  ...came.waits.flatMap((wait) => ofWait(wait, limits)),
  ...came.holds.flatMap((hold) => ofHold(hold, limits)),
  ...ofOwn(came, limits),
];
