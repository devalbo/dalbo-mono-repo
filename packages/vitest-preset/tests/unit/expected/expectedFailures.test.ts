import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type CollectedFile,
  markedToFail,
  refusedByExit,
  refusingExpectedFailures,
} from "#src/expected/expectedFailures.ts";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** No test may be expected to fail (slice-031a). */

const CONFIG = join(import.meta.dirname, "planted.config.ts");
const VITEST = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "..",
  "..",
  "node_modules",
  ".bin",
  "vitest",
);

/** A run by the preset's settings over one planted test file. */
const runOver = (source: Parameters<typeof writeFileSync>[1]) => {
  // A folder deeper: a run looks beside its package for others (preset.test.ts, packageWith).
  const root = join(tempFolder("planted-"), "package");
  mkdirSync(root);
  writeFileSync(join(root, "planted.test.ts"), source);
  const env = { ...process.env, PLANTED_ROOT: root, NO_COLOR: "1", VITEST: "" };
  const { status, stdout, stderr } = spawnSync(VITEST, ["run", "--config", CONFIG], {
    env,
    encoding: "utf8",
    cwd: root,
  });
  return { status, said: `${stdout}${stderr}` };
};

/** Each way of marking one, planted in one file, and what isn't one. */
const PLANTED = `
const throwing = () => { throw new Error("known"); };
const kept = { fails: true };
it.fails("one", throwing);
test.fails.each([1])("two %i", throwing);
it("three", { fails: true }, throwing);
it("four", kept, throwing);
it.concurrent.fails("five", throwing);
describe("six", { fails: true }, () => { it("inherits it", throwing); });
it.skip("seven", { fails: true, tags: ["test-phase:by-hand"] }, throwing);
it("isn't one: a plain object with fails in it", () => { expect(kept.fails).toBe(true); });
`;

describe("a test expected to fail, however it's marked", () => {
  it("is refused by the run, each named with its file, though every test passed", () => {
    // Act
    const { status, said } = runOver(PLANTED);

    // Assert
    expect(status, said).toBe(1);
    const named = said.split("\n").filter((line) => line.startsWith("  planted.test.ts > "));
    expect(named, said).toStrictEqual(
      ["one", "two 1", "three", "four", "five", "six > inherits it", "seven"].map(
        (name) => `  planted.test.ts > ${name}`,
      ),
    );
    expect(said).toMatch(/Tests {2}1 passed \| 6 expected fail \| 1 skipped/u);
  });

  it("isn't found in a run with none", () => {
    // Act
    const { status, said } = runOver(
      'it("passes", () => { expect({ fails: true }).toBeDefined(); });',
    );

    // Assert
    expect(status, said).toBe(0);
    expect(said).not.toContain("expected to fail");
  });
});

/** A test file with one test marked and one not. */
const file: CollectedFile = {
  relativeModuleId: "tests/unit/a.test.ts",
  children: {
    allTests: () => [
      { fullName: "marked", options: { fails: true } },
      { fullName: "plain", options: { fails: undefined } },
    ],
  },
};

describe("the refusal", () => {
  const before = process.exitCode;
  afterEach(() => {
    process.exitCode = before;
    vi.restoreAllMocks();
  });

  it("names each marked test, and no other", () => {
    // Act, Assert
    expect(markedToFail([file])).toStrictEqual(["  tests/unit/a.test.ts > marked"]);
  });

  it("is given at a run's end, once, and only when a test is marked", () => {
    // Arrange
    const said: ShownWords[] = [];
    const { onTestRunEnd } = refusingExpectedFailures((words) => {
      said.push(words);
    });

    // Act
    onTestRunEnd([]);

    // Assert
    expect(said).toStrictEqual([]);

    // Act
    onTestRunEnd([file]);

    // Assert
    expect(said).toHaveLength(1);
    expect(said[0]).toContain("  tests/unit/a.test.ts > marked");
  });

  it("is said on stderr, the run's exit 1", () => {
    // Arrange
    const said = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    // Act
    refusedByExit(shownWords("why"));

    // Assert
    expect([said.mock.calls, process.exitCode]).toStrictEqual([[["why\n"]], 1]);
  });
});
