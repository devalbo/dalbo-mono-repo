import { describe, expect, it } from "vitest";
import { type Checked, checkAll } from "../../../src/commands/all.ts";
import type { CommandResult } from "../../../src/commands/result.ts";
import { listRuns, summarizeRuns } from "../../../src/commands/runs.ts";
import type { Fact } from "../../../src/facts/schema.ts";
import { factId } from "../../../src/facts/store.ts";
import { runEndedFact, runStartedFact, taskRunFact } from "../../helpers/factStoreContract.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { RUN_REPORT, moonProjects, runReport } from "../../helpers/moon.ts";
import { resultFile } from "../../helpers/results.ts";

const P = "/repo/packages/p";
const NO_STORE = { store: undefined, author: undefined, relay: undefined };

/** A fact as the store lists it, written by agent-a. */
const stored = <T extends Fact>(fact: T) => {
  const { type: _type, ...body } = fact;
  return { ...body, id: factId(fact), author: "agent-a" };
};

/** Runs `dalbo all` over a fake, and hands back what the store holds after. */
const checkedAll = async (
  options: FakeOptions,
): Promise<{ result: CommandResult<Checked>; facts: readonly Fact[] }> => {
  const fake = fakeContext({ script: moonProjects({ p: P }), ...options });
  const result = await checkAll(fake.ctx, P, { force: false, store: NO_STORE });
  const rows = [...fake.facts.stores.values()].flatMap((store) => [...store.values()]);
  return { result, facts: rows.map(({ fact }) => fact) };
};

describe("checkAll", () => {
  it("writes the run's start before moon, and its end, with the cache's share, after the verdict", async () => {
    const { result, facts } = await checkedAll({
      files: { ...workspaceFiles(), [`${P}/.check/lint.json`]: resultFile({ status: "fail" }) },
      moonWrites: {
        [RUN_REPORT]: runReport([
          { target: "p:lint", status: "failed" },
          { target: "p:format", status: "cached" },
        ]),
      },
    });
    expect(result).toMatchObject({ data: { cache: { tasks: 2, cached: 1, savedMs: null } } });
    const run = result.success ? result.data.run : "";
    expect(facts.map((fact) => fact.type)).toEqual([
      "runStarted",
      "taskRun",
      "taskCount",
      "taskRun",
      "runEnded",
    ]);
    expect(facts[0]).toMatchObject({
      pid: 4242,
      targets: ":typecheck :lint :coverage :css :e2e :format",
    });
    expect(factId(facts[0] ?? runStartedFact())).toBe(run);
    expect(facts.at(-1)).toMatchObject({
      run,
      outcome: "failed",
      error: null,
      tasks: 2,
      cached: 1,
    });
    expect(facts[3]).toMatchObject({ task: "format", checkStatus: "missing", run });
  });
});

describe("checkAll: a run it can't finish", () => {
  it("ends a run moon left no report for as unable, saying why", async () => {
    const { result, facts } = await checkedAll({
      files: { ...workspaceFiles(), [RUN_REPORT]: runReport([]) },
    });
    expect(result).toMatchObject({ error: { code: "REPORT_MISSING" } });
    expect(facts.at(-1)).toMatchObject({
      type: "runEnded",
      outcome: "unable",
      error: "REPORT_MISSING",
      tasks: 0,
      cached: 0,
      savedMs: null,
    });
  });

  it("refuses outside a workspace, and with a store it can't open, before moon runs", async () => {
    const fake = fakeContext();
    expect(await checkAll(fake.ctx, "/nowhere", { force: false, store: NO_STORE })).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
    const store = { ...NO_STORE, store: "evolu" };
    const inWorkspace = fakeContext({ files: workspaceFiles() });
    expect(await checkAll(inWorkspace.ctx, P, { force: true, store })).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(inWorkspace.streamed).toEqual([]);
  });
});

describe("summarizeRuns", () => {
  const start = runStartedFact();
  const run = factId(start);
  const lint = taskRunFact({ run, task: "lint", cached: true });
  const e2e = taskRunFact({ run, task: "e2e", checkStatus: "missing" });

  it("tells a finished run from an unfinished one, newest first", () => {
    const later = runStartedFact({ at: "2026-12-03T11:00:00.000Z" });
    const summaries = summarizeRuns(
      {
        started: [stored(start), stored(later)],
        ended: [stored(runEndedFact({ tasks: 2 }))],
        tasks: [stored(lint), stored(e2e), stored(taskRunFact({ run: null }))],
      },
      { machine: "elsewhere", isAlive: () => true },
    );
    expect(summaries.map((summary) => [summary.at, summary.state, summary.complete])).toEqual([
      ["2026-12-03T11:00:00.000Z", "unfinished", false],
      ["2026-12-03T09:59:00.000Z", "passed", true],
    ]);
    expect(summaries[0]).toMatchObject({ recorded: 0, expected: null, savedMs: null, error: null });
    expect(summaries[1]).toMatchObject({
      recorded: 2,
      expected: 2,
      missingResults: 1,
      cached: 1,
      savedMs: 37_542,
    });
  });

  it("calls a run whose task facts haven't all arrived incomplete", () => {
    const [summary] = summarizeRuns(
      {
        started: [stored(start)],
        ended: [stored(runEndedFact({ tasks: 3, outcome: "unable", error: "REPORT_INVALID" }))],
        tasks: [stored(lint)],
      },
      { machine: "box", isAlive: () => false },
    );
    expect(summary).toMatchObject({
      state: "unable",
      error: "REPORT_INVALID",
      recorded: 1,
      expected: 3,
      complete: false,
    });
  });
});

describe("listRuns", () => {
  it("reads the runs from the store, or refuses a store it can't open", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await listRuns(fake.ctx, P, NO_STORE)).toEqual({ success: true, data: [] });
    expect(await listRuns(fake.ctx, P, { ...NO_STORE, store: "evolu" })).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
  });
});

/** One run started on `machine`, with no end. */
const facts = (machine: string) => ({
  started: [stored(runStartedFact({ machine, owner: "agent-a" }))],
  ended: [],
  tasks: [],
});

describe("summarizeRuns: runs with no end", () => {
  it("calls one still going on this machine running, with its owner", () => {
    const [summary] = summarizeRuns(facts("box"), {
      machine: "box",
      isAlive: (pid) => pid === 4242,
    });
    expect(summary).toMatchObject({ state: "running", owner: "agent-a" });
  });

  it("calls one whose process here is gone aborted, and one elsewhere unfinished", () => {
    expect(summarizeRuns(facts("box"), { machine: "box", isAlive: () => false })[0]?.state).toBe(
      "aborted",
    );
    expect(summarizeRuns(facts("other"), { machine: "box", isAlive: () => true })[0]?.state).toBe(
      "unfinished",
    );
  });
});

describe("listRuns: running now", () => {
  it("lists only the runs going now, when asked", async () => {
    const fake = fakeContext({ files: workspaceFiles(), alive: [4242] });
    const { ctx } = fake;
    const startedHere = runStartedFact({ machine: "box" });
    await ctx.facts
      .open("/home/me/.local/share/dalbo/0123456789ab", { kind: "sqlite", author: null })
      .then(async (store) => {
        await store.write([
          startedHere,
          runStartedFact({ machine: "box", pid: 1, at: "2026-12-03T08:00:00.000Z" }),
        ]);
      });
    const running = await listRuns(ctx, P, NO_STORE, true);
    expect(running.success && running.data.map((run) => run.pid)).toEqual([4242]);
    const all = await listRuns(ctx, P, NO_STORE);
    expect(all.success && all.data.map((run) => run.state)).toEqual(["running", "aborted"]);
  });
});
