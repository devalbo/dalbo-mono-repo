import { type ShownWords, shownWords, type shownWordsSchema } from "dalbo-brands";
import type { z } from "zod";
import type { Files } from "#src/adapters/filesPort.ts";
import type { Exit } from "#src/cli/args.ts";
import { runCli } from "#src/cli/commands.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import type { CheckLogged, CheckTold, RunLogged } from "#src/commands/check/dalboCheck.contract.ts";
import { loggedText } from "#src/commands/check/logLines.ts";
import { checksStoodIn } from "./checksStoodIn.ts";
import { type FakeOptions, fakeContext, path } from "#tests/helpers/fakeContext.ts";

/** `dalbo runs` typed, over logs and reports in memory (slice-003a4). */

type Text = z.input<typeof shownWordsSchema>;
type Texts = Readonly<Record<Text, Text>>;
const FOLDER = "/store";
export const PROCESS = 7001;

/** What this computer has: its two logs, the reports, which processes are running, and what it's called. */
export interface Computer extends Pick<FakeOptions, "running" | "machine"> {
  readonly runs: readonly RunLogged[];
  readonly checks?: readonly CheckLogged[];
  readonly reports?: Texts;
  /** At the end of the log of runs, as it is. */
  readonly spoilt?: Text;
  /** Why no file can be read, where none can. */
  readonly unread?: Text;
  /** Where it's typed: the repo, unless it's given. */
  readonly from?: Text;
}

export interface RunsTyped {
  readonly exit: Exit;
  /** Each line it printed. */
  readonly lines: readonly ShownWords[];
}

const textOf = (lines: readonly (RunLogged | CheckLogged)[]) =>
  lines.map((line) => loggedText(line)).join("");

const filesOf = ({ runs, checks, reports, spoilt }: Computer): Texts => ({
  "/repo/pnpm-workspace.yaml": "",
  [`${FOLDER}/check-runs.log.jsonl`]: `${textOf(runs)}${spoilt ?? ""}`,
  [`${FOLDER}/check-results.log.jsonl`]: textOf(checks ?? []),
  ...reports,
});

export const runsTyped = async (
  words: readonly z.input<typeof cliWordSchema>[],
  computer: Computer,
): Promise<RunsTyped> => {
  const { ctx, printed } = fakeContext({
    files: filesOf(computer),
    testStoreDir: FOLDER,
    machine: computer.machine ?? "a-computer",
    running: computer.running ?? [],
  });
  const typed = ["runs", ...words].map((word) => cliWordSchema.parse(word));
  const { unread } = computer;
  const readText: Files["readText"] = (file) =>
    unread === undefined ? ctx.files.readText(file) : Promise.reject(new Error(unread));
  const outside = { ...ctx, files: { ...ctx.files, readText }, checks: checksStoodIn({}) };
  const exit = await runCli(outside, typed, path(computer.from ?? "/repo"));
  return {
    exit,
    lines: printed
      .join("\n")
      .split("\n")
      .map((line) => shownWords(line)),
  };
};

/** A report's files, of the run the helpers' lines are of: `start` is that it was begun, by `PROCESS`. */
export const report = (end: Text | null, told: readonly CheckTold[]): Texts => {
  const at = `${FOLDER}/check-reports/8QmTq0aXb1cD2eF3gH4iJw`;
  const start = { worktreeAt: "/repo", startedCommand: ["node", "checks.ts"], process: PROCESS };
  return {
    [`${at}/start.json`]: JSON.stringify(start),
    ...(end === null ? {} : { [`${at}/end.json`]: end }),
    ...(told.length === 0
      ? {}
      : { [`${at}/told.jsonl`]: told.map((line) => JSON.stringify(line)).join("\n") }),
  };
};
