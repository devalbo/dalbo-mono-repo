import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import {
  checksOfferedSchema,
  checkToldSchema,
  exitedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import { howToldEnded } from "#src/commands/check/howItEnded.ts";

/**
 * This repo's own program for its checks and dalbo, which meet in a file alone (slice-003a4, Design 2): what the one tells is what the other reads.
 * moon is one that stands in, and it's inside a run already, so git is asked nothing and nothing is put in this computer's record.
 */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const PROGRAM = join(import.meta.dirname, "../../../../vitest-preset/bin/checks.ts");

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

type Typed = Parameters<typeof join>;
/** The program run in a folder of its own, its lines as dalbo's contract reads them: one it can't read throws. */
const ran = (fails: Typed[number], ...typed: Typed) => {
  const folder = tempFolder("checks-program-");
  const toldIn = join(folder, "told.jsonl");
  writeFileSync(join(folder, "moon"), MOON, { mode: 0o755 });
  const { status, stdout } = spawnSync(process.execPath, [PROGRAM, ...typed, "--told-in", toldIn], {
    cwd: folder,
    encoding: "utf8",
    env: {
      ...process.env,
      HOME: folder,
      FAILS: fails,
      DALBO_CHECK_RUN: "a-run",
      PATH: [folder, process.env.PATH].join(delimiter),
    },
  });
  const text = existsSync(toldIn) ? readFileSync(toldIn, "utf8").trimEnd() : "";
  const told = text.split("\n").filter((line) => line !== "");
  return {
    exited: exitedSchema.parse(status),
    stdout,
    told: told.map((line) => checkToldSchema.parse(JSON.parse(line))),
  };
};

describe(
  "this repo's program for its checks, as dalbo reads it",
  { tags: ["joins:checks-program+dalbo-check"] },
  () => {
    it.each([
      { typed: ["--before", "review"], partial: false },
      { typed: ["--before", "main"], partial: false },
      { typed: ["--before", "next-day"], partial: false },
      { typed: ["--before", "review", "--reviewing", "source-code"], partial: true },
      { typed: ["--before", "review", "--reviewing", "running-program"], partial: true },
    ])("tells a pass of $typed, whole or in part", ({ typed, partial }) => {
      // Act
      const { exited, told } = ran("nothing", ...typed);

      // Assert
      expect(exited).toBe(0);
      expect(howToldEnded(exited, told)).toStrictEqual({ is: "passed", partial });
    });

    it.each([
      { fails: "lint", stage: "static" },
      { fails: "coverage", stage: "tests" },
    ])("tells the stage and the check that failed: $fails", ({ fails, stage }) => {
      // Act
      const { exited, told } = ran(fails, "--before", "review");

      // Assert
      expect(exited).toBe(1);
      expect(howToldEnded(exited, told)).toStrictEqual({ is: "failed", stage, failed: [fails] });
    });

    it("offers what dalbo can read, and tells nothing of a run it refuses", () => {
      // Act
      const offers = ran("nothing", "--offers");
      const refused = ran("nothing", "--before", "lunch");

      // Assert
      expect(checksOfferedSchema.parse(JSON.parse(offers.stdout)).unlessTyped).toBe("next-edit");
      expect([refused.exited, refused.told]).toStrictEqual([2, []]);
    });
  },
);
