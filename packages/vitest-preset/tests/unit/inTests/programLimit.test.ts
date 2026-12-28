import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { startVitest, type Vitest } from "vitest/node";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import {
  heldToLimit,
  LONGEST_LIMIT_MS,
  PROGRAM_LIMIT_MS,
  refuseOver,
  type Running,
} from "../../../src/inTests/programLimit.ts";
import { PROGRAM_LIMIT_HELD } from "../../../src/preset.ts";

/** A test that starts a program has a minute at least (slice-031h, Design 9). */

describe("a program started", () => {
  const start = vi.fn<(program: "git") => "git">((program) => program);
  const by = (test?: Running) => heldToLimit(start, () => test);

  it("is refused in a test with less than a minute, named, and isn't started", () => {
    // Arrange
    const low = { fullTestName: "a store > opens", timeout: 15_000 };

    // Act, Assert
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
    // Act, Assert
    expect(by(test)("git")).toBe("git");
  });
});

describe("a test's own limit (slice-031h2, Design 12)", () => {
  it("is two minutes at most: over it, it's refused, named, with both numbers", () => {
    // Arrange
    const over = { fullTestName: "a store > opens", timeout: LONGEST_LIMIT_MS + 1 };

    // Act
    const refused = () => {
      refuseOver(over);
    };

    // Assert
    expect(refused).toThrow('"a store > opens" has a limit of 120001 ms, and the most is 120000');
  });

  it.each([
    { what: "of two minutes", timeout: LONGEST_LIMIT_MS },
    { what: "of none, held by its suite's progress", timeout: 0 },
  ])("is let be $what", ({ timeout }) => {
    // Arrange
    const test = { fullTestName: "a", timeout };

    // Act
    const looked = () => {
      refuseOver(test);
    };

    // Assert
    expect(looked).not.toThrow();
  });
});

const echoed = () => execFileSync(process.execPath, ["--version"], { encoding: "utf8" });

describe("every run's own tests", () => {
  it("are held to it, whichever way they start one", () => {
    // Assert
    expect(existsSync(PROGRAM_LIMIT_HELD)).toBe(true);

    // Act, Assert
    expect(echoed).toThrow("so it needs a limit of 60000 ms or more, and has 15000");
    expect(() => spawnSync(process.execPath)).toThrow("starts a program");
  });

  it("start theirs with a minute given", { timeout: PROGRAM_LIMIT_MS }, () => {
    // Act, Assert
    expect(echoed().trim()).toBe(process.version);
  });
});

const LONG = `import { it } from "vitest";
it("too long", () => {}, 120_001);
it("long enough", () => {}, 120_000);
it("no limit", () => {}, 0);
`;

/** Each test of the run's one file, and what it failed by. */
const wentIn = (run: Pick<Vitest, "state">) =>
  run.state.getTestModules().flatMap((file) =>
    [...file.children.allTests()].map((test) => ({
      name: test.name,
      why: test.result().errors?.map(({ message }) => message) ?? [],
    })),
  );

describe("a run with the preset's setup file", () => {
  it(
    "fails a test let have over two minutes, however it was given, and no other",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const root = tempFolder("limits-");
      writeFileSync(join(root, "a.test.ts"), LONG);
      const setupFiles = [PROGRAM_LIMIT_HELD];

      // Act
      const run = await startVitest([], {
        root,
        config: false,
        watch: false,
        maxWorkers: 1,
        reporters: [{}],
        setupFiles,
      });
      const went = wentIn(run);
      await run.close();

      // Assert
      expect(went).toEqual([
        { name: "too long", why: [expect.stringContaining("has a limit of 120001 ms")] },
        { name: "long enough", why: [] },
        { name: "no limit", why: [] },
      ]);
    },
  );
});
