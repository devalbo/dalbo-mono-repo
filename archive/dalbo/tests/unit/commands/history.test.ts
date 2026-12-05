import { describe, expect, it } from "vitest";
import {
  cacheOf,
  factsOf,
  historyFile,
  lastCache,
  readHistory,
  record,
} from "../../../src/commands/history.ts";
import { factId } from "../../../src/facts/store.ts";
import { historyRowSchema } from "../../../src/schemas/history.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { RUN_REPORT, moonProjects, moonQueryFails, runReport } from "../../helpers/moon.ts";
import { resultFile } from "../../helpers/results.ts";

const HISTORY = "/home/me/.local/share/dalbo-history/0123456789ab/tasks.jsonl";
const projects = moonProjects({ p: "/repo/packages/p" });

const rowsIn = (text: string | undefined) =>
  (text ?? "")
    .trim()
    .split("\n")
    .map((line) => historyRowSchema.parse(JSON.parse(line)));

describe("historyFile", () => {
  it("lives under the home folder, named by the repo's first commit", async () => {
    expect(await historyFile(fakeContext().ctx, "/repo")).toBe(HISTORY);
  });

  it("honors an override", async () => {
    expect(await historyFile(fakeContext({ historyDir: "/h" }).ctx, "/repo")).toBe(
      "/h/0123456789ab/tasks.jsonl",
    );
  });
});

describe("record", () => {
  it("appends a row per task, with the check's finding when there is one", async () => {
    const fake = fakeContext({
      files: {
        ...workspaceFiles(),
        [RUN_REPORT]: runReport([
          { target: "p:lint", status: "passed", ms: 1500, startedAt: "2026-12-02T09:59:58.5" },
          { target: "p:typecheck", status: "cached", ms: 2, finishedAt: null },
          { target: "p:build", status: "passed", ms: null },
        ]),
        "/repo/packages/p/.check/lint.json": resultFile({
          exceptionsApplied: [{ check: "lint", files: ["a"], why: "w" }],
        }),
      },
      script: projects,
    });
    expect(await record(fake.ctx, "/repo/packages/p")).toEqual({
      success: true,
      data: { rows: 3, file: HISTORY, cache: { tasks: 3, cached: 1, savedMs: null } },
    });
    const rows = rowsIn(fake.files.get(HISTORY));
    expect(rows[0]).toEqual({
      at: "2026-12-02T10:00:00.000Z",
      startedAt: "2026-12-02T09:59:58.500Z",
      project: "p",
      task: "lint",
      ms: 1500,
      cached: false,
      status: "passed",
      finding: { status: "pass", counts: { errors: 0 }, exceptions: 1, realMs: 120 },
      source: "local",
      machine: "box",
      worktree: "/repo",
      commit: "abc1234",
    });
    expect(rows[1]).toMatchObject({
      task: "typecheck",
      cached: true,
      ms: 2,
      at: "1970-01-01T00:00:00.000Z",
    });
    expect(rows[1]?.finding).toBeUndefined();
    expect(rows[1]?.resultMissing).toBe(true);
    expect(rows[2]).toMatchObject({ task: "build", ms: 0 });
    expect(rows[2]?.resultMissing).toBeUndefined();
    expect(rows.map((row) => row.run)).toEqual([undefined, undefined, undefined]);
  });
});

describe("record: the run", () => {
  it("names the run dalbo all began, in each row and each task run fact", async () => {
    const fake = fakeContext({
      files: {
        ...workspaceFiles(),
        [RUN_REPORT]: runReport([{ target: "p:lint", status: "failed" }]),
      },
      script: projects,
    });
    const store = { store: undefined, author: undefined, relay: undefined };
    expect(await record(fake.ctx, "/repo", store, "run-1")).toMatchObject({ data: { facts: 1 } });
    expect(rowsIn(fake.files.get(HISTORY))[0]).toMatchObject({ run: "run-1", resultMissing: true });
    const facts = [...fake.facts.stores.values()].flatMap((rows) => [...rows.values()]);
    expect(facts.map(({ fact }) => fact)).toMatchObject([
      { type: "taskRun", run: "run-1", checkStatus: "missing" },
    ]);
  });
});

describe("record: appending", () => {
  it("appends to what's there, and writes nothing for a run with no tasks", async () => {
    const fake = fakeContext({
      files: { ...workspaceFiles(), [RUN_REPORT]: runReport([]), [HISTORY]: "earlier\n" },
      script: projects,
    });
    expect(await record(fake.ctx, "/repo")).toEqual({
      success: true,
      data: { rows: 0, file: HISTORY, cache: { tasks: 0, cached: 0, savedMs: 0 } },
    });
    expect(fake.files.get(HISTORY)).toBe("earlier\n");
  });
});

describe("record: where it ran", () => {
  it("tags where the run happened", async () => {
    const files = {
      ...workspaceFiles(),
      [RUN_REPORT]: runReport([{ target: "p:lint", status: "passed" }]),
    };
    const ci = fakeContext({ files, script: projects, ci: true });
    await record(ci.ctx, "/repo");
    expect(rowsIn(ci.files.get(HISTORY))[0]?.source).toBe("ci");
    const worktree = fakeContext({ files, script: projects, git: { linkedWorktree: true } });
    await record(worktree.ctx, "/repo");
    expect(rowsIn(worktree.files.get(HISTORY))[0]?.source).toBe("worktree");
  });

  it("reports a missing workspace or run report", async () => {
    expect(await record(fakeContext().ctx, "/nowhere")).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(await record(fakeContext({ files: workspaceFiles() }).ctx, "/repo")).toMatchObject({
      success: false,
      error: { code: "REPORT_MISSING" },
    });
  });
});

describe("record: to a store", () => {
  const files = {
    ...workspaceFiles(),
    [RUN_REPORT]: runReport([
      { target: "p:lint", status: "passed" },
      { target: "p:build", status: "passed" },
    ]),
    "/repo/packages/p/.check/lint.json": resultFile({ counts: { errors: 0, warnings: 2 } }),
  };
  const store = { store: "evolu", author: "agent-a", relay: undefined };

  it("writes each task run and its counts as facts, once", async () => {
    const fake = fakeContext({ files, script: projects });
    expect(await record(fake.ctx, "/repo", store)).toMatchObject({ data: { rows: 2, facts: 4 } });
    expect(await record(fake.ctx, "/repo", store)).toMatchObject({ data: { rows: 2, facts: 0 } });
    expect(fake.facts.opened[0]?.choice).toEqual({
      kind: "evolu",
      author: "agent-a",
      relay: undefined,
    });
  });

  it("refuses a store it can't open before it appends anything", async () => {
    const fake = fakeContext({ files, script: projects });
    expect(await record(fake.ctx, "/repo", { ...store, author: undefined })).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(fake.files.get(HISTORY)).toBeUndefined();
  });
});

describe("factsOf", () => {
  const row = {
    at: "t",
    project: "p",
    task: "lint",
    ms: 5,
    cached: false,
    status: "passed",
    source: "local",
    machine: "m",
    worktree: "/w",
    commit: "c",
  } as const;

  it("makes a task run without a finding into one fact with nulls", () => {
    expect(factsOf(row, "r")).toEqual([
      {
        type: "taskRun",
        repo: "r",
        ...row,
        startedAt: null,
        run: null,
        checkStatus: null,
        exceptions: null,
        realMs: null,
      },
    ]);
  });

  it("adds a count fact for each count, naming the run", () => {
    const facts = factsOf(
      { ...row, finding: { status: "fail", counts: { errors: 3 }, exceptions: 0, realMs: 4 } },
      "r",
    );
    const run = facts[0];
    expect(run).toMatchObject({ checkStatus: "fail", exceptions: 0, realMs: 4 });
    expect(facts[1]).toEqual({
      type: "taskCount",
      taskRun: factId(run),
      counter: "errors",
      value: 3,
    });
  });
});

describe("readHistory", () => {
  it("reads every row back", async () => {
    const fake = fakeContext({
      files: {
        ...workspaceFiles(),
        [RUN_REPORT]: runReport([{ target: "p:lint", status: "passed" }]),
      },
      script: projects,
    });
    await record(fake.ctx, "/repo");
    await record(fake.ctx, "/repo");
    const history = await readHistory(fake.ctx, "/repo");
    expect(history.success ? history.data.length : -1).toBe(2);
  });

  it("reports an empty history and a missing workspace", async () => {
    expect(await readHistory(fakeContext({ files: workspaceFiles() }).ctx, "/repo")).toMatchObject({
      success: false,
      error: { code: "HISTORY_EMPTY" },
    });
    expect(await readHistory(fakeContext().ctx, "/nowhere")).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
  });

  it("fails loudly on a malformed line, naming it", async () => {
    const fake = fakeContext({ files: { ...workspaceFiles(), [HISTORY]: '{"bad":true}\n' } });
    await expect(readHistory(fake.ctx, "/repo")).rejects.toThrow(`${HISTORY}:1`);
  });
});

describe("cacheOf", () => {
  const base = {
    at: "t",
    project: "p",
    status: "cached",
    source: "local",
    machine: "m",
    worktree: "/w",
    commit: "c",
  } as const;
  const finding = { status: "pass", counts: {}, exceptions: 0 } as const;

  it("counts the cached checks' own times, less what each hit cost", () => {
    expect(
      cacheOf([
        { ...base, task: "lint", ms: 5, cached: true, finding: { ...finding, realMs: 2005 } },
        { ...base, task: "css", ms: 900, cached: true, finding: { ...finding, realMs: 800 } },
        { ...base, task: "build", ms: 3, cached: true },
        { ...base, task: "e2e", ms: 9000, cached: false, finding: { ...finding, realMs: 9000 } },
      ]),
    ).toEqual({ tasks: 4, cached: 3, savedMs: 2000 });
  });

  it("can't count a saving when nothing cached was a check, and has none when nothing was cached", () => {
    expect(cacheOf([{ ...base, task: "build", ms: 3, cached: true }])).toEqual({
      tasks: 1,
      cached: 1,
      savedMs: null,
    });
    expect(cacheOf([])).toEqual({ tasks: 0, cached: 0, savedMs: 0 });
  });
});

describe("lastCache", () => {
  it("counts moon's last run, or gives nothing when there's no run or moon can't list projects", async () => {
    const files = {
      [RUN_REPORT]: runReport([{ target: "p:lint", status: "cached", ms: 20 }]),
      "/repo/packages/p/.check/lint.json": resultFile({ durationMs: 1020 }),
    };
    const fake = fakeContext({ files, script: projects });
    expect(await lastCache(fake.ctx, "/repo")).toEqual({ tasks: 1, cached: 1, savedMs: 1000 });
    expect(await lastCache(fakeContext({ script: projects }).ctx, "/repo")).toBeUndefined();
    expect(
      await lastCache(fakeContext({ files, script: moonQueryFails }).ctx, "/repo"),
    ).toBeUndefined();
  });
});
