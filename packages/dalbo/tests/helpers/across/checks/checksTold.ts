import type { z } from "zod";
import {
  type CheckLogged,
  checkLoggedSchema,
  type CheckTold,
  checkToldSchema,
  type RunLogged,
  runLoggedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { RunStart } from "#src/commands/check/recorded.ts";

/** What a program of checks tells of a run, and a log's lines (slice-003a4), each a good one but for what a test says of it. */

type ToldTyped = z.input<typeof checkToldSchema>;
type Of<T, K> = Readonly<Partial<Extract<T, { readonly is: K }>>>;
type ResultTyped = Of<ToldTyped, "check-ended">["result"];

const told = (line: ToldTyped): CheckTold => checkToldSchema.parse(line);

export const begins = (more: Of<ToldTyped, "begins">): CheckTold =>
  told({ runs: ["lint"], leavesOut: [], cache: "none", ...more, is: "begins" });
export const stageBegan = (more: Of<ToldTyped, "stage-began">): CheckTold =>
  told({ stage: "static", runs: ["lint"], ...more, is: "stage-began" });
export const checkEnded = (more: Partial<ResultTyped>): CheckTold =>
  told({
    is: "check-ended",
    result: {
      check: "lint",
      place: "facts",
      how: "passed",
      fromCache: false,
      tookMs: 307,
      waitedMs: null,
      filesRead: null,
      ...more,
    },
  });
export const stageEnded = (more: Of<ToldTyped, "stage-ended">): CheckTold =>
  told({ stage: "static", passed: true, failed: [], ...more, is: "stage-ended" });
export const ended = (passed: Extract<ToldTyped, { readonly is: "ended" }>["passed"]): CheckTold =>
  told({ is: "ended", passed });

type LoggedTyped = z.input<typeof runLoggedSchema>;
const RUN = "8QmTq0aXb1cD2eF3gH4iJw";

/** What's looked at before a program of checks is started. */
const START = {
  run: RUN,
  who: "cl-vk7",
  at: "2026-12-28T02:14:00.000Z",
  commit: "45c323c3d533a30ca71d0a7d9c22e294d5298acf",
  machineName: "a-computer",
  worktreeName: "a-worktree",
  before: "review",
  filesUncommitted: false,
  runFor: null,
  startedCommand: ["node", "checks.ts"],
  typedInFolder: ".",
  loadAtStart: null,
  coreCount: null,
};
const startSchema = runLoggedSchema.options[0].omit({ is: true, leftOut: true, cache: true });
export const runStart = (): RunStart => startSchema.parse(START);

export const runBegan = (more: Of<LoggedTyped, "began">): RunLogged =>
  runLoggedSchema.parse({ ...START, leftOut: [], cache: "none", ...more, is: "began" });
export const runEnded = (more: Of<LoggedTyped, "ended">): RunLogged =>
  runLoggedSchema.parse({
    run: RUN,
    at: "2026-12-28T02:25:00.000Z",
    how: { is: "passed", partial: false },
    exited: 0,
    treeMoved: false,
    ...more,
    is: "ended",
  });
export const runStage = (more: Of<LoggedTyped, "stage">): RunLogged =>
  runLoggedSchema.parse({
    run: RUN,
    at: "2026-12-28T02:16:00.000Z",
    stage: "static",
    how: "began",
    ...more,
    is: "stage",
  });

/** A check's line in the log of results: `lint` in `facts`, run and passed, but for what `result` says. */
export const checkKept = (
  { run = RUN }: Partial<Pick<z.input<typeof checkLoggedSchema>, "run">>,
  result: Partial<ResultTyped>,
): CheckLogged =>
  checkLoggedSchema.parse({
    run,
    at: "2026-12-28T02:17:00.000Z",
    stage: "static",
    result: {
      check: "lint",
      place: "facts",
      how: "passed",
      fromCache: false,
      tookMs: 65_000,
      waitedMs: null,
      filesRead: "0123456789abcdef",
      ...result,
    },
  });
