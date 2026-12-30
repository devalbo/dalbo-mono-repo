import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
import { started } from "#tests/unit/runs/standInMoon.ts";

/** `check.ts` as a process, with a moon that stands in (slice-047a, Design 2 and 11; slice-047b). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const NOT_RUN = "check: tests: not run, since static didn't pass";

describe("check.ts", () => {
  it.each([
    ["check", null],
    ["check:all", "whole"],
  ])("starts moon for each stage of %s, and says %s in DALBO_TEST_RUN", async (command, run) => {
    // Arrange
    const check = started({ static: "passes", tests: "passes" }, command, "--summary", "none");

    // Act
    await check.ended;

    // Assert
    const starts = check.starts();
    expect(starts.map(({ words }) => words[3])).toStrictEqual([":typecheck", ":coverage"]);
    expect(starts.map(({ words }) => words.slice(-2).join(" "))).toStrictEqual([
      "--summary none",
      "--summary none",
    ]);
    expect(starts.map((start) => start.run)).toStrictEqual([run, run]);
    expect(check.lines()).toStrictEqual([
      `${command}: static: passed`,
      `${command}: tests: passed`,
    ]);
    expect(check.child.exitCode).toBe(0);
  });

  it("keeps each stage's report, where moon keeps its last alone", async () => {
    // Arrange
    const check = started({ static: "passes", tests: "fails" }, "check");

    // Act
    await check.ended;

    // Assert
    expect(check.kept("check-static.json")).toContain("RunTask(root:static)");
    expect(check.kept("check-tests.json")).toContain("RunTask(root:tests)");
  });
});

describe("check.ts, typed as it can't be", () => {
  it("starts nothing where what's typed is refused", async () => {
    // Arrange
    const check = started({ static: "passes", tests: "passes" }, "check", "--cached");

    // Act
    await check.ended;

    // Assert
    expect([check.child.exitCode, check.starts()]).toStrictEqual([2, []]);
  });
});

describe("check.ts, where a stage doesn't pass", () => {
  it("starts no test where a static check failed, and leaves no report of an earlier run's", async () => {
    // Arrange
    const check = started({ static: "fails", tests: "passes" }, "check");

    // Act
    await check.ended;

    // Assert
    expect(check.lines()).toStrictEqual([
      "check: static: failed: root:static",
      "check: tests: not run, since static failed",
    ]);
    expect([check.starts().length, check.child.exitCode]).toStrictEqual([1, 1]);
    expect(check.kept("check-tests.json")).toBeNull();
  });

  it("names the suite that failed, and says it stopped there where it was asked to", async () => {
    // Arrange
    const check = started({ static: "passes", tests: "fails" }, "check", "--stop-at-first-failure");

    // Act
    await check.ended;

    // Assert
    expect(check.lines()).toStrictEqual([
      "check: static: passed",
      "check: tests: failed: root:tests; stopped there, so more may fail",
    ]);
    expect(check.child.exitCode).toBe(1);
  });

  it("isn't taken in by an earlier run's report where moon says all is well and writes none", async () => {
    // Arrange
    const check = started({ static: "silent", tests: "passes" }, "check");

    // Act
    await check.ended;

    // Assert
    expect(check.lines().at(-1)).toBe(NOT_RUN);
    expect([check.starts().length, check.child.exitCode]).toStrictEqual([1, 1]);
    expect(check.kept("check-static.json")).toBeNull();
  });
});

describe("check.ts, told to stop between the stages", () => {
  it("starts no test", async () => {
    // Arrange
    const check = started({ static: "stopped-after", tests: "passes" }, "check");

    // Act
    await check.ended;

    // Assert
    expect(check.begun()).toBe("moon\n");
    expect(check.lines()[0]).toBe("check: static: passed");
    expect(check.lines()[1]).toMatch(/^check: tests: didn't pass, /u);
    expect(check.child.exitCode).toBe(1);
  });
});

describe("check.ts, told to stop", () => {
  it.each<[NodeJS.Signals, "waits" | "shrugs"]>([
    ["SIGTERM", "waits"],
    ["SIGINT", "waits"],
    ["SIGHUP", "waits"],
    ["SIGTERM", "shrugs"],
  ])("by %s in static, ends all of a moon that %s, and starts no test", async (signal, does) => {
    // Arrange
    const check = started({ static: does, tests: "passes" }, "check");
    await check.real();

    // Act
    check.child.kill(signal);
    await check.exited;
    const ended = check.realEnded();
    await check.ended;

    // Assert
    expect([check.told(), ended]).toStrictEqual([signal, true]);
    expect(check.lines().at(-1)).toBe(NOT_RUN);
    expect([check.starts().length, check.child.exitCode]).toStrictEqual([1, 1]);
  });

  it.each<[NodeJS.Signals, "waits" | "shrugs"]>([
    ["SIGTERM", "waits"],
    ["SIGINT", "waits"],
    ["SIGHUP", "waits"],
    ["SIGTERM", "shrugs"],
  ])("by %s in the tests, ends all of a moon that %s, and hasn't passed", async (signal, does) => {
    // Arrange
    const check = started({ static: "passes", tests: does }, "check");
    await check.real();

    // Act
    check.child.kill(signal);
    await check.exited;
    const ended = check.realEnded();
    await check.ended;

    // Assert
    expect([check.told(), ended]).toStrictEqual([signal, true]);
    expect(check.lines()[0]).toBe("check: static: passed");
    expect(check.lines()[1]).toMatch(/^check: tests: didn't pass, /u);
    expect(check.child.exitCode).toBe(1);
  });
});
