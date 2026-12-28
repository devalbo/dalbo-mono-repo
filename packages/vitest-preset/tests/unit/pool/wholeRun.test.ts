import { describe, expect, it } from "vitest";
import { isWhole, workersTyped } from "#src/pool/wholeRun.ts";

/** Whether a run is of its whole suite, by what Vitest was given (slice-031h; cl-rp1/542). */
const QUICK = [
  ..."run --config vitest.scenarios.config.ts --project scenarios-on-paired-stores".split(" "),
  ..."--tagsFilter test-phase:quick+".split(" "),
];

describe("a run of the whole suite", () => {
  it.each([
    { args: ["run"], whole: true },
    { args: ["--run", "--coverage", "--coverage.thresholds.lines=0"], whole: true },
    { args: ["run", "--config", "vitest.property.config.ts"], whole: true },
    { args: ["run", "--config=vitest.stress.config.ts", "--maxWorkers=4"], whole: true },
    { args: ["run", "one.test.ts"], whole: false },
    { args: ["run", "--coverage", "one.test.ts"], whole: false },
    { args: ["run", "-t", "zzz"], whole: false },
    { args: ["run", "--shard=1/2"], whole: false },
    { args: QUICK, whole: false },
  ])("is $whole of $args", ({ args, whole }) => {
    // Act, Assert
    expect(isWhole("scenarios", args)).toBe(whole);
  });

  it("is `scenarios-quick`'s own, by its project and tag, and not one file of them", () => {
    // Act, Assert
    expect(isWhole("scenarios-quick", QUICK)).toBe(true);
    expect(isWhole("scenarios-quick", [...QUICK, "tx.feature"])).toBe(false);
  });
});

const PLACES = { cores: 14, none: {} };

describe("the workers somebody typed", () => {
  it.each([
    { how: "a number after =", args: ["run", "--maxWorkers=6"], many: 6 },
    { how: "a number after a space", args: ["run", "--maxWorkers", "6"], many: 6 },
    { how: "a part of the cores", args: ["run", "--maxWorkers=50%"], many: 7 },
    { how: "a small part, as one", args: ["run", "--maxWorkers=1%"], many: 1 },
    { how: "more than all the cores, as all", args: ["run", "--maxWorkers=200%"], many: 14 },
    { how: "none", args: ["run", "--maxWorkers=0"], many: undefined },
    { how: "a word", args: ["run", "--maxWorkers=many"], many: undefined },
    { how: "nothing after it", args: ["run", "--maxWorkers"], many: undefined },
    { how: "nothing at all", args: ["run"], many: undefined },
  ])("are $many, by $how", ({ args, many }) => {
    // Act, Assert
    expect(workersTyped(args, PLACES.none, PLACES.cores)).toBe(many);
  });

  it("are VITEST_MAX_WORKERS' before the command's, as Vitest has it", () => {
    // Arrange
    const env = { VITEST_MAX_WORKERS: "3" };

    // Act, Assert
    expect(workersTyped(["run", "--maxWorkers=6"], env, PLACES.cores)).toBe(3);
  });
});
