import { describe, expect, it } from "vitest";
import { lastRun } from "../../../src/commands/lastRun.ts";
import { fakeContext } from "../../helpers/fakeContext.ts";
import { RUN_REPORT, moonProjects, runReport } from "../../helpers/moon.ts";

describe("lastRun", () => {
  it("lists moon's task runs with where each result lives, skipping other actions", async () => {
    const fake = fakeContext({
      files: {
        [RUN_REPORT]: runReport([
          { action: "sync-workspace", status: "passed" },
          { action: "run-task", status: "passed" },
          { target: "dalbo:lint", status: "failed" },
          { target: "gone:lint", status: "passed" },
        ]),
      },
      script: moonProjects({ dalbo: "/repo/packages/dalbo" }),
    });
    const result = await lastRun(fake.ctx, "/repo");
    expect(result.success).toBe(true);
    const runs = result.success ? result.data.tasks : [];
    expect(runs.map((r) => [r.target, r.project, r.task, r.resultPath])).toEqual([
      ["dalbo:lint", "dalbo", "lint", "/repo/packages/dalbo/.check/lint.json"],
      ["gone:lint", "gone", "lint", undefined],
    ]);
  });

  it("reports when moon hasn't run", async () => {
    expect(await lastRun(fakeContext().ctx, "/repo")).toMatchObject({
      success: false,
      error: { code: "REPORT_MISSING" },
    });
  });
});
