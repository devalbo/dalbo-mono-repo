import { type ShownWords, shownWords } from "dalbo-brands";
import { type DurationMs, durationMsSchema, type Timestamp } from "dalbo-facts";
import type { RunListed } from "#src/commands/check/dalboCheck.contract.ts";
import type { RunSeen } from "./runsIn.ts";

/** How a run ended, in words (slice-003a4, Designs 3 to 5): a pass that's no commit's says why it isn't. */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

/** What a moment is shown by: its month, day and minute, by UTC. */
export const minuteOf = (at: Timestamp): ShownWords =>
  shownWords(at.slice("2026-".length, "2026-12-28T02:14".length).replace("T", " "));

const HASH_SHOWN = 8;
export const hashSaid = (commit: RunListed["commit"]): ShownWords =>
  shownWords(commit.slice(0, HASH_SHOWN));

/** Of a run that had nothing to run: the commit it's the same as, and the run that passed of it, or that there's none. */
export const unchangedSaid = (
  sameAs: RunListed["commit"],
  stoodOn: RunSeen["began"] | null,
): ShownWords => {
  const since = `nothing has changed since ${hashSaid(sameAs)}`;
  if (stoodOn === null)
    return shownWords(`${since}, and this computer has no run of it that passed`);
  const { before, run, who, at } = stoodOn;
  return shownWords(
    `${since}, which passed before ${String(before)}: run ${run}, ${who}, ${minuteOf(at)}`,
  );
};

export const tookSaid = (ms: DurationMs): ShownWords => {
  if (ms < MINUTE) return shownWords(`${String(Math.round(ms / SECOND))} s`);
  if (ms < HOUR) return shownWords(`${String(Math.floor(ms / MINUTE))} m`);
  return shownWords(
    `${String(Math.floor(ms / HOUR))} h ${String(Math.floor((ms % HOUR) / MINUTE))} m`,
  );
};

/** A run, with the first line of the one it stands on, where it had nothing to run. */
export interface RunShownWith extends RunSeen {
  readonly stoodOn: RunSeen["began"] | null;
}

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

const howSaid = ({
  listed,
  stoodOn,
}: Pick<RunShownWith, "listed" | "stoodOn">): readonly Parameters<typeof shownWords>[0][] => {
  const { how } = listed;
  switch (how.is) {
    case "passed":
      return passSaid(listed, how.partial);
    case "failed":
      return [["failed", how.stage, how.failed.join(", ")].filter(Boolean).join(": ")];
    case "disagrees":
      return [`not a pass: ${how.why}`];
    case "nothing-changed":
      return [unchangedSaid(how.sameAs, stoodOn)];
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
  !endRecorded && ["passed", "failed", "disagrees", "nothing-changed"].includes(how.is);

/** How long it took, where it's known to have ended. */
const lasted = ({ began, endedAt }: Pick<RunShownWith, "began" | "endedAt">) => {
  if (endedAt === null) return [];
  const ms = Date.parse(endedAt) - Date.parse(began.at);
  return [tookSaid(durationMsSchema.parse(Math.max(0, ms)))];
};

/** How it ended, and how long it took. */
export const endSaid = ({ listed, began, endedAt, stoodOn }: RunShownWith): ShownWords => {
  const unrecorded = isUnrecorded(listed) ? ["end not recorded"] : [];
  return shownWords(
    [...howSaid({ listed, stoodOn }), ...lasted({ began, endedAt }), ...unrecorded].join(", "),
  );
};
