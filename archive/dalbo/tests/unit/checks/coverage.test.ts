import { describe, expect, it } from "vitest";
import { coverage } from "../../../src/checks/coverage.ts";
import { exitWith, fakeContext } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

const SUMMARY = "/repo/packages/p/.check/coverage/coverage-summary.json";
const summary = (pct: number, branches = pct): string =>
  JSON.stringify({
    total: { lines: { pct }, statements: { pct }, functions: { pct }, branches: { pct: branches } },
  });

describe("coverage", () => {
  it("passes at the minimum", async () => {
    const fake = fakeContext({ files: { [SUMMARY]: summary(100) } });
    expect(await coverage.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "pass",
      counts: { lines: 100, branches: 100, functions: 100, statements: 100, minimum: 100 },
      reports: [".check/coverage/coverage-summary.json"],
    });
  });

  it("fails below the package's minimum, and passes above a lowered one", async () => {
    const fake = fakeContext({ files: { [SUMMARY]: summary(100, 85) } });
    expect((await coverage.run(fake.ctx, pkgUnderCheck())).status).toBe("fail");
    expect((await coverage.run(fake.ctx, pkgUnderCheck([], 80))).status).toBe("pass");
  });

  it("fails when the tests fail, even at full coverage", async () => {
    const fake = fakeContext({ files: { [SUMMARY]: summary(100) }, script: () => exitWith(1) });
    expect((await coverage.run(fake.ctx, pkgUnderCheck())).status).toBe("fail");
  });

  it("fails with no summary: the tests never got as far as measuring", async () => {
    const fake = fakeContext({ script: () => exitWith(1, "No test files found") });
    expect(await coverage.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "fail",
      counts: { testsPassed: 0 },
      reports: [],
    });
  });

  it("leaves a reasoned exception's files out of the measurement", async () => {
    const fake = fakeContext({ files: { [SUMMARY]: summary(100) } });
    await coverage.run(
      fake.ctx,
      pkgUnderCheck([{ check: "coverage", files: ["src/words.ts"], why: "static list" }]),
    );
    expect(fake.calls[0]?.args).toContain("--coverage.exclude=src/words.ts");
  });
});
