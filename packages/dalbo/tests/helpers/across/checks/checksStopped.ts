import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { vi } from "vitest";
import { startsChecksOf, type Stoppable } from "#src/adapters/node/processes.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { type CheckTold, checkToldSchema } from "#src/commands/check/dalboCheck.contract.ts";
import type { Exited } from "#src/commands/check/followed.ts";
import { PROGRAM, resultsOf } from "./checksProgram.ts";

/** This repo's own program for its checks, started as dalbo starts it, and stopped as its tests run (slice-003a4, Design 13). */

const BEGUN = "tests.begun";
const MOON_STARTS = "moon.starts";
/** Every check passes, till it's given the one `WAITS_AT` names. Then it waits till it's stopped, and then reports as moon does: `property` had passed, and `coverage` was going. Or, with `ENDS_WELL`, both had passed as the stop came, and it exits 0. */
const MOON_THAT_WAITS = `#!${process.execPath}
const { appendFileSync, mkdirSync, writeFileSync } = require("node:fs");
appendFileSync("${MOON_STARTS}", "started\\n");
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
if (checks.includes(process.env.WAITS_AT)) {
  process.on("SIGTERM", () => {
    if (process.env.ENDS_WELL === "yes") {
      report("completed", [action("property", "passed", 0), action("coverage", "passed", 0)]);
      process.exit(0);
    }
    report("terminated", [action("property", "passed", 0), action("coverage", "failed", null)]);
    process.exit(143);
  });
  setTimeout(() => {}, 30_000);
  writeFileSync("${BEGUN}", "");
} else {
  report("completed", checks.map((check) => action(check, "passed", 0)));
}
`;

type Word = ReturnType<typeof join>;
/** The step, the check it's stopped at, and whether what had begun passes all the same. */
interface StoppedAt {
  readonly before: Word;
  readonly waitsAt: Word;
  readonly endsWell: "yes" | "no";
}
interface StoppedRun {
  readonly exited: Exited;
  readonly told: readonly CheckTold[];
  /** The last two checks told of, each with how it ended. */
  readonly lastTwo: readonly Word[];
  /** Each time moon was started, a word. */
  readonly moonStarts: readonly Word[];
}
/** A step's checks, stopped once the tests have begun: dalbo is told to by a SIGTERM, and passes it on. */
export const stoppedInItsTests = async ({
  before,
  waitsAt,
  endsWell,
}: StoppedAt): Promise<StoppedRun> => {
  const folder = filePathSchema.parse(tempFolder("checks-stopped-"));
  const toldIn = join(folder, "told.jsonl");
  writeFileSync(join(folder, "moon"), MOON_THAT_WAITS, { mode: 0o755 });
  vi.stubEnv("PATH", [folder, process.env.PATH].join(delimiter));
  vi.stubEnv("HOME", folder);
  vi.stubEnv("ENDS_WELL", endsWell);
  vi.stubEnv("WAITS_AT", waitsAt);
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
  return {
    exited,
    told,
    lastTwo: resultsOf(told)
      .slice(-2)
      .map(({ check, how }) => `${check} ${how}`),
    moonStarts: readFileSync(join(folder, MOON_STARTS), "utf8").trimEnd().split("\n"),
  };
};
