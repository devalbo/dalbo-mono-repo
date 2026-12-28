import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import { stepVariableSchema, stepWordSchema } from "#src/adapters/git/startSteps.contract.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import {
  type CheckTold,
  checkToldSchema,
  exitedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { Exited } from "#src/commands/check/followed.ts";

/** This repo's own program for its checks, run with a moon and a git that stand in (slice-003a4, Design 2). */

export const PROGRAM = join(import.meta.dirname, "../../../../../vitest-preset/bin/checks.ts");

/** Every task it's given passes, in one package, but those of the check named in `fails`. */
const MOON = `#!${process.execPath}
const { mkdirSync, writeFileSync } = require("node:fs");
const fails = process.env.FAILS;
const checks = process.argv.filter((word) => word.startsWith(":")).map((word) => word.slice(1));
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
/** A git whose branch parted from its base at `PARTED`, with nothing changed since. */
const GIT = `#!${process.execPath}
if (process.argv[2] === "merge-base") process.stdout.write("${PARTED}\\n");
`;

const givenSchema = z.record(stepVariableSchema, stepWordSchema);
type Typed = Parameters<typeof join>;
interface ProgramRan {
  readonly exited: Exited;
  readonly stdout: Awaited<ReturnType<typeof nodeProcesses.run>>["stdout"];
  readonly told: readonly CheckTold[];
}
/** The program run in a folder of its own, its lines as dalbo's contract reads them: one it can't read throws. */
export const programRan = async (fails: Typed[number], ...typed: Typed): Promise<ProgramRan> => {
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
      DALBO_CHECK_RUN: "a-run",
      PATH: [folder, process.env.PATH].join(delimiter),
    }),
  );
  const text = existsSync(toldIn) ? readFileSync(toldIn, "utf8").trimEnd() : "";
  const told = text.split("\n").filter((line) => line !== "");
  return {
    exited: exitedSchema.parse(code),
    stdout,
    told: told.map((line) => checkToldSchema.parse(JSON.parse(line))),
  };
};
