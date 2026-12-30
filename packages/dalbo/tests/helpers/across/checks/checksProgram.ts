import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import {
  type CheckTold,
  checkToldSchema,
  exitedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { Exited } from "#src/commands/check/followed.ts";
import { stepVariableSchema, stepWordSchema } from "dalbo-version-control";

/** This repo's own program for its checks, run with a moon and a git that stand in (slice-003a4, Design 2). */

export const PROGRAM = join(import.meta.dirname, "../../../../../vitest-preset/bin/checks.ts");

const MOON_GIVEN = "moon-given.jsonl";
/** Every task it's given passes, in one package, but those of the check `FAILS` names. Given the one `LOST` names, it's killed, and reports nothing. */
const MOON = `#!${process.execPath}
const { appendFileSync, mkdirSync, writeFileSync } = require("node:fs");
const { FAILS: fails, LOST: lost } = process.env;
appendFileSync("${MOON_GIVEN}", JSON.stringify(process.argv.slice(2)) + "\\n");
const checks = process.argv.filter((word) => word.startsWith(":")).map((word) => word.slice(1));
if (checks.includes(lost)) process.kill(process.pid, "SIGKILL");
const actions = checks.map((check) => ({
  label: "RunTask(brands:" + check + ")",
  status: check === fails ? "failed" : "passed",
  duration: { secs: 1, nanos: 5 },
  finishedAt: "2026-12-28T17:32:42.530943",
  operations: [{ status: "passed", meta: { type: "hash-generation", hash: "0123456789abcdef" } }],
}));
mkdirSync(".moon/cache", { recursive: true });
writeFileSync(".moon/cache/runReport.json", JSON.stringify({ status: "completed", actions }));
process.exit(checks.includes(fails) ? 1 : 0);
`;

export const PARTED = "98f885d4b0c1d2e3f405162738495a6b7c8d9e0f";
/** A git whose one branch is `main`, and that parted from it at `PARTED`, with nothing changed since. Of another branch it says what git does: nothing, ending 1. */
const GIT = `#!${process.execPath}
const asked = process.argv.slice(2);
if (asked.includes("rev-parse") && !asked.includes("refs/heads/main")) process.exit(1);
if (asked.includes("merge-base") || asked.includes("rev-parse")) process.stdout.write("${PARTED}\\n");
`;

const givenSchema = z.record(stepVariableSchema, stepWordSchema);
type Typed = Parameters<typeof join>;
const wordsSchema = z.array(toolArgSchema);
interface ProgramRan {
  readonly exited: Exited;
  readonly stdout: Awaited<ReturnType<typeof nodeProcesses.run>>["stdout"];
  readonly told: readonly CheckTold[];
  /** moon's own reports, put beside the file it told in. */
  readonly reports: readonly Typed[number][];
  /** The words moon was given, each time it was started. */
  readonly moonGiven: readonly Readonly<ReturnType<typeof wordsSchema.parse>>[];
}
type Result = Extract<CheckTold, { readonly is: "check-ended" }>["result"];
/** Each check's own result, of the lines told. */
export const resultsOf = (told: readonly CheckTold[]): readonly Result[] =>
  told.flatMap((line) => (line.is === "check-ended" ? [line.result] : []));

/** Which check moon is to fail, and which it's to be killed at. */
interface MoonStandsIn {
  readonly fails: Typed[number];
  readonly lost: Typed[number];
}
const linesOf = (path: Typed[number]) =>
  (existsSync(path) ? readFileSync(path, "utf8").trimEnd() : "")
    .split("\n")
    .filter((line) => line !== "");

/** The program run in a folder of its own, its lines as dalbo's contract reads them: one it can't read throws. */
export const programRanBy = async (
  { fails, lost }: MoonStandsIn,
  ...typed: Typed
): Promise<ProgramRan> => {
  const folder = tempFolder("checks-program-");
  const toldIn = join(folder, "told.jsonl");
  writeFileSync(join(folder, "moon"), MOON, { mode: 0o755 });
  writeFileSync(join(folder, "git"), GIT, { mode: 0o755 });
  const { code, stdout } = await nodeProcesses.run(
    toolSchema.parse(process.execPath),
    [PROGRAM, ...typed, "--told-in", toldIn].map((word) => toolArgSchema.parse(word)),
    filePathSchema.parse(folder),
    null,
    givenSchema.parse({
      HOME: folder,
      FAILS: fails,
      LOST: lost,
      DALBO_CHECK_RUN: "a-run",
      PATH: [folder, process.env.PATH].join(delimiter),
    }),
  );
  return {
    exited: exitedSchema.parse(code),
    stdout,
    told: linesOf(toldIn).map((line) => checkToldSchema.parse(JSON.parse(line))),
    reports: readdirSync(folder)
      .filter((name) => /^moon-.*\.json$/u.test(name))
      .toSorted(),
    moonGiven: linesOf(join(folder, MOON_GIVEN)).map((line) => wordsSchema.parse(JSON.parse(line))),
  };
};

/** The same, by a moon that's never killed. */
export const programRan = (fails: Typed[number], ...typed: Typed): Promise<ProgramRan> =>
  programRanBy({ fails, lost: "nothing" }, ...typed);
