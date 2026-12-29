import { existsSync, readFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  type RunId,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import type { z } from "zod";
import {
  type CheckLogged,
  checkLoggedSchema,
  type RunLogged,
  runLoggedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { StartRepo } from "#tests/helpers/git/starts/startRepo.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** What dalbo kept of a scenario's runs of its checks (slice-003a4): its two logs, read by the contract's own lines, and each run's report. */

/** The folder of the store there. */
export const storeIn = ({ main }: StartRepo): StoreFolder => storeFolderSchema.parse(storeOf(main));

/** One of the two logs, by its name in the store's folder. */
type Log = "check-runs" | "check-results";
export const LOGS: readonly Log[] = ["check-runs", "check-results"];
export const logAt = ({ main }: StartRepo, log: Log): FilePath =>
  filePathSchema.parse(join(storeOf(main), `${log}.log.jsonl`));

/** What a crash leaves of a line it was writing: no end, and no line's end after it. */
export const CUT_SHORT = shownWords('{"is":"began","run":"8Qm');

/** Every line but that one is a whole line of the contract's, or the scenario fails here. */
const linesOf = <Line>(at: FilePath, schema: z.ZodType<Line>): readonly Line[] => {
  if (!existsSync(at)) return [];
  const lines = readFileSync(at, "utf8").split("\n");
  const whole = lines.filter((line) => line !== "" && line !== CUT_SHORT);
  return whole.map((line) => schema.parse(JSON.parse(line)));
};
export const runLines = (repo: StartRepo): readonly RunLogged[] =>
  linesOf(logAt(repo, "check-runs"), runLoggedSchema);
export const resultLines = (repo: StartRepo): readonly CheckLogged[] =>
  linesOf(logAt(repo, "check-results"), checkLoggedSchema);

type Begun = Extract<RunLogged, { readonly is: "began" }>;
type Ended = Extract<RunLogged, { readonly is: "ended" }>;
/** The first line of each run, in the order they were kept: what it was, as it began. */
export const begunIn = (repo: StartRepo): readonly Begun[] =>
  runLines(repo).filter((line) => line.is === "began");
/** The last run kept; its scenario has run the checks. */
export const lastIn = (repo: StartRepo): Begun => {
  const last = begunIn(repo).at(-1);
  if (last === undefined) throw new Error("no run is kept");
  return last;
};
/** The run kept before the last; its scenario has run the checks twice. */
export const runBeforeLast = (repo: StartRepo): RunId => {
  const before = begunIn(repo).at(-2);
  if (before === undefined) throw new Error("no run is kept before the last");
  return before.run;
};
/** How a run is kept as having ended; undefined while no end is. */
export const endOf = (repo: StartRepo, run: RunId): Ended | undefined => {
  const ends = runLines(repo).filter((line) => line.is === "ended");
  return ends.find((line) => line.run === run);
};

/** Each run's report on this computer: its folder, by the file that says where the run was. */
export const reportsOf = async ({ main }: StartRepo): Promise<readonly FilePath[]> => {
  const files = await readdir(storeOf(main), { recursive: true, withFileTypes: true });
  return files
    .filter((file) => file.isFile() && file.name === "start.json")
    .map((file) => filePathSchema.parse(file.parentPath));
};
