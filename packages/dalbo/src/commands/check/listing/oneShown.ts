import { type ShownWords, shownWords } from "dalbo-brands";
import type { DurationMs } from "dalbo-facts";
import type { RunListed } from "#src/commands/check/runsListed.contract.ts";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import type { CheckSeen } from "./checksSeen.ts";
import { endSaid, minuteOf, type RunShownWith, tookSaid } from "./howSaid.ts";
import { unreadableSaid } from "./runsShown.ts";
import type { OneRunSeen } from "./runsSeen.ts";

/** `dalbo runs <run>`, printed (slice-003a4, Designs 12 and 13): the run whole, its stages, and each of its checks. */

const treeSaid = ({ tree }: Pick<RunListed, "tree">): ShownWords => {
  if (tree === "as-committed") return shownWords("every file as committed");
  if (tree === "not-committed") return shownWords("files not committed");
  return shownWords(
    tree === "moved"
      ? "files or a commit that moved as it ran"
      : "not known: nobody looked at its end",
  );
};

type Words = Parameters<typeof shownWords>[0];
interface Fact {
  readonly name: Words;
  readonly said: Words | null;
}

const busySaid = ({ loadAtStart, coreCount }: RunShownWith["began"]): Words | null =>
  loadAtStart === null || coreCount === null
    ? null
    : `${loadAtStart.toFixed(1)} processes for ${String(coreCount)} cores, as it began`;

const leftOutSaid = ({ listed, began: { leftOut } }: RunShownWith): Words => {
  if (listed.how.is === "nothing-changed") return "nothing: there was nothing to run";
  if (leftOut === null) return "not known: the program didn't say";
  return leftOut.length === 0 ? "nothing" : leftOut.join(", ");
};

const factsOf = (run: RunShownWith): readonly Fact[] => {
  const { listed, began } = run;
  return [
    { name: "run", said: listed.run },
    { name: "who", said: listed.who },
    { name: "for", said: listed.runFor },
    { name: "before", said: listed.before },
    { name: "commit", said: listed.commit },
    { name: "over", said: treeSaid(listed) },
    { name: "cache", said: listed.cache },
    { name: "left out", said: leftOutSaid(run) },
    { name: "began", said: minuteOf(listed.began) },
    { name: "ended", said: endSaid(run) },
    { name: "started", said: listed.startedCommand.join(" ") },
    { name: "worktree", said: began.worktreeName },
    { name: "folder", said: listed.typedInFolder },
    { name: "computer", said: began.machineName },
    { name: "busy", said: busySaid(began) },
  ];
};

const NAMES_WIDE = 10;
const factsShown = (run: RunShownWith): readonly Words[] =>
  factsOf(run).flatMap(({ name, said }) =>
    said === null ? [] : [`${name.padEnd(NAMES_WIDE)}${said}`],
  );

type Stage = OneRunSeen["stages"][number];
const STAGES: readonly Column<Stage>[] = [
  { head: "STAGE", cell: ({ stage }) => stage, flush: "left" },
  { head: "AT", cell: ({ at }) => minuteOf(at), flush: "left" },
  { head: "HOW", cell: ({ how }) => how, flush: "left" },
];

const tookOr = (ms: DurationMs | null): Words => (ms === null ? "-" : tookSaid(ms));
const fromSaid = ({ result, ranBy }: CheckSeen): Words => {
  if (!result.fromCache) return "run";
  return ranBy === null ? "the cache" : `the cache, run by ${ranBy}`;
};
const CHECKS: readonly Column<CheckSeen>[] = [
  { head: "CHECK", cell: ({ result }) => result.check, flush: "left" },
  { head: "IN", cell: ({ result }) => result.place, flush: "left" },
  { head: "HOW", cell: ({ result }) => result.how, flush: "left" },
  { head: "TOOK", cell: ({ result }) => tookOr(result.tookMs), flush: "right" },
  { head: "WAITED", cell: ({ result }) => tookOr(result.waitedMs), flush: "right" },
  { head: "FROM", cell: fromSaid, flush: "left" },
];

const tableUnder = <Line>(
  columns: readonly Column<Line>[],
  lines: readonly Line[],
): readonly Words[] => (lines.length === 0 ? [] : ["", tableOf(columns, lines)]);

export const oneShown = ({ run, stages, checks, unreadable }: OneRunSeen): ShownWords =>
  shownWords(
    [
      ...factsShown(run),
      ...tableUnder(STAGES, stages),
      ...tableUnder(CHECKS, checks),
      ...unreadableSaid(unreadable),
    ].join("\n"),
  );
