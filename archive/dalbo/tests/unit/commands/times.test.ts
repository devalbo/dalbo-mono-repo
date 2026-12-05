import { describe, expect, it } from "vitest";
import { times, timings } from "../../../src/commands/times.ts";
import type { HistoryRow } from "../../../src/schemas/history.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";

const row = (
  project: string,
  task: string,
  ms: number,
  cached = false,
  finding?: HistoryRow["finding"],
): HistoryRow => ({
  at: "t",
  project,
  task,
  ms,
  cached,
  status: cached ? "cached" : "passed",
  ...(finding === undefined ? {} : { finding }),
  source: "local",
  machine: "box",
  worktree: "/repo",
  commit: "c",
});

const finding = (status: "pass" | "fail"): NonNullable<HistoryRow["finding"]> => ({
  status,
  counts: { errors: 0 },
  exceptions: 0,
  realMs: 9,
});

describe("timings", () => {
  const rows = [
    row("p", "lint", 300, false, finding("fail")),
    row("p", "lint", 100, false, finding("pass")),
    row("p", "lint", 2, true),
    row("a", "typecheck", 50),
  ];

  it("groups by target, sorted, with real runs and cache hits apart", () => {
    expect(timings(rows, { project: undefined, task: undefined })).toEqual([
      { target: "a:typecheck", runs: 1, hits: 0, medianMs: 50, p95Ms: 50, lastFinding: undefined },
      {
        target: "p:lint",
        runs: 2,
        hits: 1,
        medianMs: 100,
        p95Ms: 300,
        lastFinding: finding("pass"),
      },
    ]);
  });

  it("shows a check that left no result as its last finding, not the finding before", () => {
    const crashed: HistoryRow = { ...row("p", "lint", 40), resultMissing: true };
    const [lint] = timings([...rows, crashed], { project: "p", task: "lint" });
    expect(lint?.lastFinding).toBe("missing");
  });

  it("filters by project and task", () => {
    expect(timings(rows, { project: "a", task: undefined }).map((t) => t.target)).toEqual([
      "a:typecheck",
    ]);
    expect(timings(rows, { project: undefined, task: "lint" }).map((t) => t.target)).toEqual([
      "p:lint",
    ]);
  });

  it("has no times for a target that only ever hit the cache", () => {
    expect(
      timings([row("p", "lint", 1, true)], { project: undefined, task: undefined })[0],
    ).toMatchObject({ runs: 0, hits: 1, medianMs: undefined });
  });
});

describe("times", () => {
  it("passes on readHistory's failure", async () => {
    expect(
      await times(fakeContext({ files: workspaceFiles() }).ctx, "/repo", {
        project: undefined,
        task: undefined,
      }),
    ).toMatchObject({
      success: false,
      error: { code: "HISTORY_EMPTY" },
    });
  });

  it("times what's recorded", async () => {
    const file = "/home/me/.local/share/dalbo-history/0123456789ab/tasks.jsonl";
    const fake = fakeContext({
      files: { ...workspaceFiles(), [file]: `${JSON.stringify(row("p", "lint", 10))}\n` },
    });
    expect(await times(fake.ctx, "/repo", { project: undefined, task: undefined })).toMatchObject({
      success: true,
      data: [{ target: "p:lint", runs: 1 }],
    });
  });
});
