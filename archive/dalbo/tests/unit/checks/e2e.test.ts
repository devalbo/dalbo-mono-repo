import { describe, expect, it } from "vitest";
import { E2E_REPORT, e2e } from "../../../src/checks/e2e.ts";
import { type Fake, exitWith, fakeContext } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

const REPORT = `/repo/packages/p/${E2E_REPORT}`;

const reportOf = (expected: number, unexpected: number, skipped = 0): string =>
  JSON.stringify({ stats: { expected, unexpected, flaky: 0, skipped }, suites: [] });

describe("e2e", () => {
  it("runs the package's Playwright and counts its report", async () => {
    // Playwright overwrites the empty report the check seeded
    const fake: Fake = fakeContext({
      script: () => {
        fake.files.set(REPORT, reportOf(25, 0, 5));
        return exitWith(0, "26 passed\n");
      },
    });
    expect(await e2e.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "pass",
      counts: { passed: 25, failed: 0, flaky: 0, skipped: 5 },
      reports: [E2E_REPORT],
    });
    expect(fake.calls[0]).toMatchObject({ tool: "playwright", args: ["test"] });
    expect(fake.printed).toEqual(["26 passed"]);
  });

  it("fails on a failed test", async () => {
    const fake: Fake = fakeContext({
      script: () => {
        fake.files.set(REPORT, reportOf(24, 1));
        return exitWith(1);
      },
    });
    expect(await e2e.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "fail",
      counts: { failed: 1 },
    });
  });

  it("fails with nothing run when Playwright dies before reporting", async () => {
    const fake = fakeContext({ script: () => exitWith(1, "", "webServer failed\n") });
    expect(await e2e.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "fail",
      counts: { passed: 0, failed: 0 },
    });
    expect(fake.printed).toEqual(["webServer failed"]);
  });
});
