import { spawn, spawnSync } from "node:child_process";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { z } from "zod";

/**
 * cl-rp1's case 52 of slice-031h2: a real suite killed while its test has a real dalbo running, and a real relay. Nothing of theirs
 * holds a worker, so nothing else would ever find them: the helper that starts one ends it.
 */

const PACKAGE = join(import.meta.dirname, "..", "..", "..");
const VITEST = join(PACKAGE, "..", "..", "node_modules", "vitest", "vitest.mjs");
const A_MINUTE_MS = 60_000;

const processSchema = z
  .string()
  .regex(/^\s*\d+\s+\d+\s+\S/u)
  .transform((line) => {
    const [pid, parent, ...command] = line.trim().split(/\s+/u);
    return { pid: Number(pid), parent: Number(parent), command: command.join(" ") };
  });
type Running = z.output<typeof processSchema>;
const runningNow = (): readonly Running[] =>
  spawnSync("ps", ["-axo", "pid=,ppid=,command="], { encoding: "utf8" })
    .stdout.split("\n")
    .flatMap((line) => processSchema.safeParse(line).data ?? []);
/** All that a process started, and what those did. */
const under = (pid: Running["pid"], all: readonly Running[]): readonly Running[] =>
  all.filter((one) => one.parent === pid).flatMap((one) => [one, ...under(one.pid, all)]);
/** Those of them still there, by number and command both, as a number can be another's by then. */
const left = (them: readonly Running[]) => {
  const now = runningNow();
  return them.filter(({ pid, command }) =>
    now.some((one) => one.pid === pid && one.command === command),
  );
};

/** The one test there is that has both, one after the other. */
const suiteWithBoth = () => {
  const report = join(tempFolder("suite-killed-"), "report.json");
  const config = ["--config", "vitest.integration.config.ts", `--outputFile.json=${report}`];
  const its = ["commandsRecorded", "-t", "dalbo relay served"];
  return spawn(process.execPath, [VITEST, "run", ...config, ...its], {
    cwd: PACKAGE,
    stdio: "ignore",
  });
};

describe("52: a suite killed", () => {
  it.each([
    ["dalbo", / init --store /u],
    ["relay", /^\S+ \S+dalbo\.ts relay --port /u],
  ])(
    "while its test has a real %s running leaves nothing of it a minute after",
    { timeout: PROGRAM_LIMIT_MS + A_MINUTE_MS },
    async (_what, command) => {
      // Arrange
      const suite = suiteWithBoth();
      const its = await vi.waitFor(
        () => {
          const all = under(suite.pid ?? 0, runningNow());
          expect(all.map((one) => one.command)).toContainEqual(expect.stringMatching(command));
          return all;
        },
        { timeout: 45_000, interval: 10 },
      );
      onTestFinished(() => {
        for (const { pid } of left(its)) process.kill(pid, "SIGKILL");
      });

      // Act
      suite.kill("SIGKILL");

      // Assert
      await vi.waitFor(
        () => {
          expect(left(its)).toStrictEqual([]);
        },
        { timeout: A_MINUTE_MS, interval: 200 },
      );
    },
  );
});
