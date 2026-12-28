import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { vi } from "vitest";
import { startsChecksOf, type Stoppable } from "#src/adapters/node/processes.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { type CheckTold, checkToldSchema } from "#src/commands/check/dalboCheck.contract.ts";
import type { Exited } from "#src/commands/check/followed.ts";
import { PROGRAM } from "./checksProgram.ts";

/** This repo's own program for its checks, started as dalbo starts it, and stopped as its tests run (slice-003a4, Design 13). */

const BEGUN = "tests.begun";
/** Every static check passes. In the tests it waits till it's stopped, and then reports as moon does: `property` had passed, and `coverage` was going. */
const MOON_THAT_WAITS = `#!${process.execPath}
const { mkdirSync, writeFileSync } = require("node:fs");
const checks = process.argv.filter((word) => word.startsWith(":")).map((word) => word.slice(1));
const action = (check, status, exitCode) => ({
  label: "RunTask(facts:" + check + ")",
  status,
  duration: { secs: 1, nanos: 5 },
  finishedAt: "2026-12-28T17:32:42.530943",
  operations: [{ status, meta: { type: "task-execution", exitCode } }],
});
const report = (status, actions) => {
  mkdirSync(".moon/cache", { recursive: true });
  writeFileSync(".moon/cache/runReport.json", JSON.stringify({ status, actions }));
};
if (!checks.includes("typecheck")) {
  process.on("SIGTERM", () => {
    report("terminated", [action("property", "passed", 0), action("coverage", "failed", null)]);
    process.exit(143);
  });
  setTimeout(() => {}, 30_000);
  writeFileSync("${BEGUN}", "");
} else {
  report("completed", checks.map((check) => action(check, "passed", 0)));
}
`;

interface StoppedRun {
  readonly exited: Exited;
  readonly told: readonly CheckTold[];
  /** The last two checks told of, each with how it ended. */
  readonly lastTwo: readonly Parameters<typeof toolArgSchema.parse>[0][];
}
/** A step's checks, stopped once the tests have begun: dalbo is told to by a SIGTERM, and passes it on. */
export const stoppedInItsTests = async (
  before: Parameters<typeof toolArgSchema.parse>[0],
): Promise<StoppedRun> => {
  const folder = filePathSchema.parse(tempFolder("checks-stopped-"));
  const toldIn = join(folder, "told.jsonl");
  writeFileSync(join(folder, "moon"), MOON_THAT_WAITS, { mode: 0o755 });
  vi.stubEnv("PATH", [folder, process.env.PATH].join(delimiter));
  vi.stubEnv("HOME", folder);
  vi.stubEnv("DALBO_CHECK_RUN", "a-run");
  const on = vi.fn<Stoppable["on"]>();
  const words = [PROGRAM, "--before", before, "--told-in", toldIn];
  const run = startsChecksOf({ on, off: vi.fn<Stoppable["off"]>() })(
    toolSchema.parse(process.execPath),
    words.map((word) => toolArgSchema.parse(word)),
    folder,
  );
  await vi.waitUntil(() => existsSync(join(folder, BEGUN)), 30_000);
  for (const [signal, heard] of on.mock.calls) if (signal === "SIGTERM") heard();
  const exited = await run;
  const lines = readFileSync(toldIn, "utf8").trimEnd().split("\n");
  const told = lines.map((line) => checkToldSchema.parse(JSON.parse(line)));
  const results = told.flatMap((line) => (line.is === "check-ended" ? [line.result] : []));
  return { exited, told, lastTwo: results.slice(-2).map(({ check, how }) => `${check} ${how}`) };
};
