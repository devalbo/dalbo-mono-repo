import { describe, expect, it } from "vitest";
import { verdict, verdictPassed } from "../../../src/commands/verdict.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { RUN_REPORT, moonProjects, runReport } from "../../helpers/moon.ts";
import { resultFile } from "../../helpers/results.ts";

describe("verdict", () => {
  it("sorts the last run's results into passed, failed and missing", async () => {
    const fake = fakeContext({
      files: {
        ...workspaceFiles(),
        [RUN_REPORT]: runReport([
          { target: "p:lint", status: "failed" },
          { target: "p:typecheck", status: "passed" },
          { target: "p:css", status: "failed" },
          { target: "gone:lint", status: "passed" },
          { target: "p:build", status: "failed" },
          { target: "p:bundle", status: "cached" },
          { target: "p:format", status: "passed" },
        ]),
        "/repo/packages/p/.check/format.json": resultFile({ check: "format", status: "skipped" }),
        "/repo/packages/p/.check/lint.json": resultFile({ status: "fail" }),
        "/repo/packages/p/.check/typecheck.json": resultFile({ check: "typecheck" }),
      },
      script: moonProjects({ p: "/repo/packages/p" }),
    });
    const result = await verdict(fake.ctx, "/repo");
    if (!result.success) {
      throw new Error("expected a verdict");
    }
    expect(result.data.passed.map((r) => r.check)).toEqual(["typecheck"]);
    expect(result.data.failed.map((r) => r.check)).toEqual(["lint"]);
    expect(result.data.skipped.map((r) => r.check)).toEqual(["format"]);
    expect(result.data.missing).toEqual(["p:css", "gone:lint"]);
    expect(result.data.tasksFailed).toEqual(["p:build"]);
    expect(verdictPassed(result.data)).toBe(false);
  });

  it("passes only with no failures and nothing missing", () => {
    const clean = { passed: [], failed: [], skipped: [], missing: [], tasksFailed: [] };
    expect(verdictPassed(clean)).toBe(true);
    expect(verdictPassed({ ...clean, missing: ["p:lint"] })).toBe(false);
    expect(verdictPassed({ ...clean, tasksFailed: ["p:build"] })).toBe(false);
  });

  it("reports a missing workspace or run report", async () => {
    expect(await verdict(fakeContext().ctx, "/nowhere")).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(await verdict(fakeContext({ files: workspaceFiles() }).ctx, "/repo")).toMatchObject({
      success: false,
      error: { code: "REPORT_MISSING" },
    });
  });
});
