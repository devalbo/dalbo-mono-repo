import type { CheckLogs } from "#src/commands/check/checkLogs.ts";
import type { LogRead, RunsAsked } from "#src/commands/check/runsListed.contract.ts";
import { type CheckSeen, checksSeen } from "./checksSeen.ts";
import { endFound } from "./endFound.ts";
import type { EndsBy } from "./endPorts.ts";
import type { RunShownWith } from "./howSaid.ts";
import { type LoggedOf, type RunSeen, runsSeenIn } from "./runsIn.ts";
import { stoodOnBy } from "./standsOn.ts";

/** The runs somebody asked for, each with its end, and one with its stages and checks (slice-003a4, Design 12). */

/** How many a list has, newest first. */
const LISTED = 20;

export interface RunsSeen {
  readonly is: "list";
  readonly runs: readonly RunShownWith[];
  /** How many there are of what was asked, these among them. */
  readonly inAll: LogRead["unreadable"];
  readonly unreadable: LogRead["unreadable"];
}
export interface OneRunSeen {
  readonly is: "one";
  readonly run: RunShownWith;
  readonly stages: readonly LoggedOf<"stage">[];
  readonly checks: readonly CheckSeen[];
  readonly unreadable: LogRead["unreadable"];
}

const isAsked =
  ({ run, commit, agent }: RunsAsked) =>
  ({ listed }: RunSeen): ReturnType<typeof Boolean> =>
    [run ?? listed.run, commit ?? listed.commit, agent ?? listed.who].join(" ") ===
    [listed.run, listed.commit, listed.who].join(" ");

export const listSeen = async (
  ends: EndsBy,
  { lines, unreadable }: LogRead,
  asked: RunsAsked,
): Promise<RunsSeen> => {
  const all = runsSeenIn(lines).filter(isAsked(asked));
  const newest = all.slice(0, LISTED).map(async (each) => {
    const run = await endFound({ ...ends, lines }, each);
    return { ...run, stoodOn: stoodOnBy(run.listed.how, lines) };
  });
  const runs = await Promise.all(newest);
  return { is: "list", runs, inAll: all.length, unreadable };
};

export const oneSeen = async (
  logs: CheckLogs,
  { lines, unreadable }: LogRead,
  run: RunShownWith,
): Promise<OneRunSeen> => {
  const results = await logs.checks();
  const { run: id } = run.listed;
  return {
    is: "one",
    run,
    stages: lines.flatMap((line) => (line.is === "stage" && line.run === id ? [line] : [])),
    checks: checksSeen(results.lines, id),
    unreadable: unreadable + results.unreadable,
  };
};
