import { type ShownWords, shownWords } from "dalbo-brands";
import { type DurationMs, durationMsSchema } from "dalbo-facts";
import type { RunListed } from "#src/commands/check/dalboCheck.contract.ts";
import type { RunSeen } from "./runsIn.ts";

/** How a run ended, in words (slice-003a4, Designs 3 to 5): a pass that's no commit's says why it isn't. */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

export const tookSaid = (ms: DurationMs): ShownWords => {
  if (ms < MINUTE) return shownWords(`${String(Math.round(ms / SECOND))} s`);
  if (ms < HOUR) return shownWords(`${String(Math.floor(ms / MINUTE))} m`);
  return shownWords(
    `${String(Math.floor(ms / HOUR))} h ${String(Math.floor((ms % HOUR) / MINUTE))} m`,
  );
};

/** What of the files it was run on makes it no commit's pass. */
const treeSaid = ({ tree }: Pick<RunListed, "tree">): ShownWords | null => {
  if (tree === "not-committed") return shownWords("files not committed");
  return tree === "moved" ? shownWords("files moved as it ran") : null;
};

const passSaid = (listed: RunListed, partial: ReturnType<typeof Boolean>) =>
  [
    partial ? "passed in part" : "passed",
    treeSaid(listed),
    listed.cache === "not-for-this-step" ? "from the cache, which its step can't be" : null,
  ].filter((words) => words !== null);

const howSaid = (listed: RunListed): readonly Parameters<typeof shownWords>[0][] => {
  const { how } = listed;
  switch (how.is) {
    case "passed":
      return passSaid(listed, how.partial);
    case "failed":
      return [["failed", how.stage, how.failed.join(", ")].filter(Boolean).join(": ")];
    case "disagrees":
      return [`not a pass: ${how.why}`];
    case "running":
      return ["running"];
    case "never-ended":
      return ["never ended"];
    case "no-end-recorded":
      return ["no end recorded"];
  }
};

/** Whether it's known to have ended, and the log hasn't got it. */
const isUnrecorded = ({ how, endRecorded }: RunListed) =>
  !endRecorded && ["passed", "failed", "disagrees"].includes(how.is);

/** How it ended, and how long it took. */
export const endSaid = ({ listed, began, endedAt }: RunSeen): ShownWords => {
  const took =
    endedAt === null
      ? []
      : [tookSaid(durationMsSchema.parse(Math.max(0, Date.parse(endedAt) - Date.parse(began.at))))];
  const unrecorded = isUnrecorded(listed) ? ["end not recorded"] : [];
  return shownWords([...howSaid(listed), ...took, ...unrecorded].join(", "));
};
