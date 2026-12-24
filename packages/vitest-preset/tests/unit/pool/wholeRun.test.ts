import { describe, expect, it } from "vitest";
import { isWhole, workersTyped } from "../../../src/pool/wholeRun.ts";

/** Whether a run is of its whole suite, by what Vitest was given (slice-031h; cl-rp1/542). */
const QUICK = [
  ..."run --config vitest.scenarios.config.ts --project scenarios-on-paired-stores".split(" "),
  ..."--tagsFilter test-phase:quick+".split(" "),
];

describe("a run of the whole suite", () => {
  it.each([
    { args: ["run"], whole: true },
    { args: ["--run", "--coverage", "--coverage.thresholds.lines=0"], whole: true },
    { args: ["run", "--config", "vitest.seams.config.ts"], whole: true },
    { args: ["run", "--config=vitest.stress.config.ts", "--maxWorkers=4"], whole: true },
    { args: ["run", "one.test.ts"], whole: false },
    { args: ["run", "--coverage", "one.test.ts"], whole: false },
    { args: ["run", "-t", "zzz"], whole: false },
    { args: ["run", "--shard=1/2"], whole: false },
    { args: QUICK, whole: false },
  ])("is $whole of $args", ({ args, whole }) => {
    expect(isWhole("scenarios", args)).toBe(whole);
  });

  it("is `scenarios-quick`'s own, by its project and tag, and not one file of them", () => {
    expect(isWhole("scenarios-quick", QUICK)).toBe(true);
    expect(isWhole("scenarios-quick", [...QUICK, "tx.feature"])).toBe(false);
  });
});

describe("the workers a run is given", () => {
  it("are its `--maxWorkers=`, and none where that's no number of them", () => {
    expect(workersTyped(["run", "--maxWorkers=6"])).toBe(6);
    expect(workersTyped(["run", "--maxWorkers=0"])).toBeUndefined();
    expect(workersTyped(["run", "--maxWorkers=50%"])).toBeUndefined();
    expect(workersTyped(["run"])).toBeUndefined();
  });
});
