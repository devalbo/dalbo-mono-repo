import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { endsWithSuite } from "#src/inTests/endsWithSuite.ts";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";

/** `check.ts` as a process, with a moon that stands in (slice-047a, Design 2 and 11). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const BIN = join(import.meta.dirname, "..", "..", "..", "bin", "check.ts");
const GIVEN = "given.json";
const REAL = "real.pid";
/** It writes down what it's given, then does as the case says: one that shrugs is told to stop and says all is well. */
const moonThat = (does: "fails" | "passes" | "waits" | "shrugs") => `#!${process.execPath}
const { spawnSync } = require("node:child_process");
const { writeFileSync } = require("node:fs");
writeFileSync("${GIVEN}", JSON.stringify({ words: process.argv.slice(2), run: process.env.DALBO_TEST_RUN ?? null }));
if ("${does}" === "fails") process.exit(3);
if ("${does}" === "shrugs") {
  process.on("SIGTERM", () => process.exit(0));
  setTimeout(() => {}, 30_000);
  writeFileSync("${REAL}", String(process.pid));
}
if ("${does}" === "waits") spawnSync(process.execPath, ["real.js"], { stdio: "inherit" });
`;
/** As the real moon: started by a small program that waits for it. Told to stop, it takes a moment over it and says all is well. */
const REAL_MOON = `const { writeFileSync } = require("node:fs");
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => setTimeout(() => process.exit(0), 300));
setTimeout(() => {}, 30_000);
writeFileSync("${REAL}", String(process.pid));
`;

const givenSchema = z.object({ words: z.array(z.string()), run: z.string().nullable() });
const pidSchema = z.string().min(1).transform(Number);

const started = (does: Parameters<typeof moonThat>[0], ...typed: Parameters<typeof join>) => {
  const folder = tempFolder("check-bin-");
  writeFileSync(join(folder, "moon"), moonThat(does), { mode: 0o755 });
  writeFileSync(join(folder, "real.js"), REAL_MOON);
  const { DALBO_TEST_RUN: _run, ...env } = process.env;
  const child = endsWithSuite(
    spawn(process.execPath, [BIN, ...typed], {
      cwd: folder,
      env: { ...env, PATH: [folder, process.env["PATH"]].join(delimiter) },
      stdio: "ignore",
    }),
  );
  return { folder, child, ended: once(child, "close") };
};
const isThere = (pid: z.output<typeof pidSchema>) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

describe("check.ts", () => {
  it.each([
    ["check", null],
    ["check:all", "whole"],
  ])("starts moon for %s, and says %s in DALBO_TEST_RUN", async (command, run) => {
    // Arrange
    const { folder, child, ended } = started("passes", command, "--summary", "none");

    // Act
    await ended;

    // Assert
    const given = givenSchema.parse(JSON.parse(readFileSync(join(folder, GIVEN), "utf8")));
    expect(given.words.slice(0, 2)).toEqual(["run", ":typecheck"]);
    expect(given.words.slice(-2)).toEqual(["--summary", "none"]);
    expect([given.run, child.exitCode]).toEqual([run, 0]);
  });

  it("ends as moon does where a check failed", async () => {
    // Arrange
    const { child, ended } = started("fails", "check");

    // Act
    await ended;

    // Assert
    expect(child.exitCode).toBe(3);
  });

  it("starts nothing where what's typed is refused", async () => {
    // Arrange
    const { folder, child, ended } = started("passes", "check", "--cached");

    // Act
    await ended;

    // Assert
    expect([child.exitCode, existsSync(join(folder, GIVEN))]).toEqual([2, false]);
  });
});

describe("check.ts, told to stop", () => {
  it.each<[NodeJS.Signals, Parameters<typeof moonThat>[0]]>([
    ["SIGTERM", "waits"],
    ["SIGINT", "waits"],
    ["SIGHUP", "waits"],
    ["SIGTERM", "shrugs"],
  ])("by %s, ends all of a moon that %s, waits for it, and hasn't passed", async (signal, does) => {
    // Arrange
    const { folder, child, ended } = started(does, "check");
    const pid = await vi.waitFor(
      () => pidSchema.parse(readFileSync(join(folder, REAL), "utf8")),
      PROGRAM_LIMIT_MS / 2,
    );

    // Act
    child.kill(signal);
    await ended;

    // Assert
    expect(isThere(pid)).toBe(false);
    expect(child.exitCode).toBe(1);
  });
});
