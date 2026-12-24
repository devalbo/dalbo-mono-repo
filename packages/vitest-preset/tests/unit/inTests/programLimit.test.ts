import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { heldToLimit, PROGRAM_LIMIT_MS, type Running } from "../../../src/inTests/programLimit.ts";
import { PROGRAM_LIMIT_HELD } from "../../../src/preset.ts";

/** A test that starts a program has a minute at least (slice-031h, Design 9). */

describe("a program started", () => {
  const start = vi.fn((program: unknown) => program);
  const by = (test?: Running) => heldToLimit(start, () => test);

  it("is refused in a test with less than a minute, named, and isn't started", () => {
    const low = { fullTestName: "a store > opens", timeout: 15_000 };
    expect(() => by(low)("git")).toThrow(
      '"a store > opens" starts a program, so it needs a limit of 60000 ms or more, and has 15000 (slice-031h)',
    );
    expect(start).not.toHaveBeenCalled();
  });

  it.each([
    { what: "in a test with a minute", test: { fullTestName: "a", timeout: PROGRAM_LIMIT_MS } },
    { what: "in one with no limit at all", test: { fullTestName: "a", timeout: 0 } },
    { what: "outside a test, as in a hook", test: undefined },
  ])("is started as ever $what", ({ test }) => {
    expect(by(test)("git")).toBe("git");
  });
});

const echoed = () => execFileSync(process.execPath, ["--version"], { encoding: "utf8" });

describe("every run's own tests", () => {
  it("are held to it, whichever way they start one", () => {
    expect(existsSync(PROGRAM_LIMIT_HELD)).toBe(true);
    expect(echoed).toThrow("so it needs a limit of 60000 ms or more, and has 15000");
    expect(() => spawnSync(process.execPath)).toThrow("starts a program");
  });

  it("start theirs with a minute given", { timeout: PROGRAM_LIMIT_MS }, () => {
    expect(echoed().trim()).toBe(process.version);
  });
});
