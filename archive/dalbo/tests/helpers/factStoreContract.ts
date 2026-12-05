import { describe, expect, it } from "vitest";
import { COORD_TYPES, type Fact, MERGE_TYPES, SLOT_TYPES } from "../../src/facts/schema.ts";
import { type FactStore, factId } from "../../src/facts/store.ts";
import { REPO, TEAMWORK_FACTS } from "./coordFacts.ts";

/** A run as `dalbo all` begins it; `fields` override. */
export const runStartedFact = (
  fields: Partial<Extract<Fact, { type: "runStarted" }>> = {},
): Extract<Fact, { type: "runStarted" }> => ({
  type: "runStarted",
  repo: REPO,
  at: "2026-12-03T09:59:00.000Z",
  source: "local",
  machine: "box",
  worktree: "/repo",
  commit: "abc1234",
  pid: 4242,
  owner: "repo",
  targets: ":lint :format",
  force: false,
  ...fields,
});

/** How that run ended; `fields` override. */
export const runEndedFact = (
  fields: Partial<Extract<Fact, { type: "runEnded" }>> = {},
): Extract<Fact, { type: "runEnded" }> => ({
  type: "runEnded",
  run: factId(runStartedFact()),
  at: "2026-12-03T10:01:00.000Z",
  outcome: "passed",
  error: null,
  tasks: 2,
  cached: 1,
  savedMs: 37_542,
  ...fields,
});

/** A task run as `record` would write it; `fields` override. */
export const taskRunFact = (
  fields: Partial<Extract<Fact, { type: "taskRun" }>> = {},
): Extract<Fact, { type: "taskRun" }> => ({
  type: "taskRun",
  repo: REPO,
  run: factId(runStartedFact()),
  at: "2026-12-03T10:00:00.000Z",
  startedAt: "2026-12-03T09:59:58.500Z",
  project: "dalbo",
  task: "lint",
  ms: 1500,
  cached: false,
  status: "passed",
  source: "local",
  machine: "box",
  worktree: "/repo",
  commit: "abc1234",
  checkStatus: "pass",
  exceptions: 1,
  realMs: 1400,
  ...fields,
});

export const taskCountFact = (
  fields: Partial<Extract<Fact, { type: "taskCount" }>> = {},
): Extract<Fact, { type: "taskCount" }> => ({
  type: "taskCount",
  taskRun: factId(taskRunFact()),
  counter: "errors",
  value: 0,
  ...fields,
});

/** A smell a lint run found; `fields` override. */
export const smellFact = (
  fields: Partial<Extract<Fact, { type: "smell" }>> = {},
): Extract<Fact, { type: "smell" }> => ({
  type: "smell",
  taskRun: factId(taskRunFact()),
  file: "src/a.ts",
  rule: "eslint(complexity)",
  line: 12,
  column: 3,
  value: 11,
  message: "function has a complexity of 11. Maximum allowed is 8.",
  ...fields,
});

/** Opens the store under test as an author, on the same storage each time within one test. */
export type OpenAs = (author: string) => Promise<FactStore>;

/** Gives each test fresh storage and the way to open stores on it. */
export type Fresh = () => Promise<OpenAs>;

const using = async <T>(store: FactStore, body: (store: FactStore) => Promise<T>): Promise<T> => {
  try {
    return await body(store);
  } finally {
    await store.close();
  }
};

const writingAndReading = (fresh: Fresh) => {
  it("keeps every field of a fact, with its id and author", async () => {
    const open = await fresh();
    const run = taskRunFact();
    const listed = await using(await open("agent-a"), async (store) => {
      expect(await store.write([run])).toEqual({ written: 1, skipped: 0 });
      return store.list("taskRun");
    });
    const { type: _type, ...body } = run;
    expect(listed).toEqual([{ ...body, id: factId(run), author: "agent-a" }]);
  });

  it("keeps a run's start and end, every field", async () => {
    const open = await fresh();
    const start = runStartedFact({ force: true });
    const end = runEndedFact({ outcome: "unable", error: "REPORT_MISSING", savedMs: null });
    const listed = await using(await open("agent-a"), async (store) => {
      await store.write([start, end]);
      return [await store.list("runStarted"), await store.list("runEnded")];
    });
    const { type: _start, ...started } = start;
    const { type: _end, ...ended } = end;
    expect(listed).toEqual([
      [{ ...started, id: factId(start), author: "agent-a" }],
      [{ ...ended, id: factId(end), author: "agent-a" }],
    ]);
  });
};

const nullsAndTypes = (fresh: Fresh) => {
  it("keeps nulls, a missing result, and fractional counts", async () => {
    const open = await fresh();
    const run = taskRunFact({
      run: null,
      checkStatus: null,
      exceptions: null,
      realMs: null,
      cached: true,
    });
    const crashed = taskRunFact({ task: "e2e", checkStatus: "missing" });
    const share = taskCountFact({ counter: "share", value: 0.25 });
    await using(await open("agent-a"), async (store) => {
      await store.write([run, crashed, share]);
      const runs = await store.list("taskRun");
      expect(runs.find((row) => row.task === "e2e")?.checkStatus).toBe("missing");
      expect(runs.find((row) => row.task === "lint")).toMatchObject({
        run: null,
        checkStatus: null,
        exceptions: null,
        realMs: null,
        cached: true,
      });
      expect((await store.list("taskCount"))[0]).toMatchObject({ counter: "share", value: 0.25 });
    });
  });
};

const smells = (fresh: Fresh) => {
  it("keeps a smell, with or without a place and a measure", async () => {
    const open = await fresh();
    const placed = smellFact();
    const bare = smellFact({ line: null, column: null, value: null, rule: "eslint(max-lines)" });
    const listed = await using(await open("agent-a"), async (store) => {
      await store.write([placed, bare]);
      return store.list("smell");
    });
    const { type: _placed, ...placedBody } = placed;
    const { type: _bare, ...bareBody } = bare;
    expect(listed.toSorted((a, b) => a.rule.localeCompare(b.rule))).toEqual([
      { ...placedBody, id: factId(placed), author: "agent-a" },
      { ...bareBody, id: factId(bare), author: "agent-a" },
    ]);
  });

  it("lists each type apart", async () => {
    const open = await fresh();
    await using(await open("agent-a"), async (store) => {
      await store.write([
        runStartedFact(),
        runEndedFact(),
        taskRunFact(),
        taskCountFact(),
        taskCountFact({ counter: "warnings" }),
      ]);
      expect(await store.list("runStarted")).toHaveLength(1);
      expect(await store.list("runEnded")).toHaveLength(1);
      expect(await store.list("taskRun")).toHaveLength(1);
      expect(await store.list("taskCount")).toHaveLength(2);
    });
  });
};

const coordination = (fresh: Fresh) => {
  it("keeps every coordination, slot and merge fact, every field, with or without its nullable ones", async () => {
    const open = await fresh();
    const types = [...COORD_TYPES, ...SLOT_TYPES, ...MERGE_TYPES];
    const facts = TEAMWORK_FACTS;
    const listed = await using(await open("agent-a"), async (store) => {
      expect(await store.write(facts)).toEqual({ written: facts.length, skipped: 0 });
      return Promise.all(types.map((type) => store.list(type)));
    });
    const expected = types.map((type) =>
      facts
        .filter((fact) => fact.type === type)
        .map((fact) => {
          const { type: _type, ...body } = fact;
          return { ...body, id: factId(fact), author: "agent-a" };
        })
        .toSorted((a, b) => a.id.localeCompare(b.id)),
    );
    expect(listed.map((rows) => rows.toSorted((a, b) => a.id.localeCompare(b.id)))).toEqual(
      expected,
    );
  });
};

const exclusively = (fresh: Fresh) => {
  it("runs an exclusive body, keeping what it writes and handing back what it gives", async () => {
    const open = await fresh();
    await using(await open("agent-a"), async (store) => {
      const result = await store.exclusive(async () => {
        await store.write([taskRunFact()]);
        return (await store.list("taskRun")).length;
      });
      expect(result).toBe(1);
      expect(await store.list("taskRun")).toHaveLength(1);
    });
  });
};

const writingOnce = (fresh: Fresh) => {
  it("writes a fact once, however often it's given", async () => {
    const open = await fresh();
    await using(await open("agent-a"), async (store) => {
      expect(await store.write([taskRunFact(), taskRunFact()])).toEqual({ written: 1, skipped: 1 });
      expect(await store.write([taskRunFact(), taskRunFact({ ms: 9 })])).toEqual({
        written: 1,
        skipped: 1,
      });
      expect(await store.write([])).toEqual({ written: 0, skipped: 0 });
      expect(await store.list("taskRun")).toHaveLength(2);
    });
  });

  it("keeps facts once the store is closed and opened again", async () => {
    const open = await fresh();
    await using(await open("agent-a"), (store) => store.write([taskRunFact()]));
    const listed = await using(await open("agent-a"), (store) => store.list("taskRun"));
    expect(listed.map((row) => row.id)).toEqual([factId(taskRunFact())]);
  });
};

const sharingBetweenAuthors = (fresh: Fresh) => {
  it("shows each author the others' facts, each with its own author", async () => {
    const open = await fresh();
    await using(await open("agent-a"), (store) => store.write([taskRunFact({ task: "lint" })]));
    await using(await open("agent-b"), (store) => store.write([taskRunFact({ task: "format" })]));
    const listed = await using(await open("agent-c"), (store) => store.list("taskRun"));
    expect(listed.map(({ task, author }) => `${task} by ${String(author)}`).toSorted()).toEqual([
      "format by agent-b",
      "lint by agent-a",
    ]);
  });

  it("keeps a fact two authors both wrote once", async () => {
    const open = await fresh();
    await using(await open("agent-a"), (store) => store.write([taskRunFact()]));
    const second = await using(await open("agent-b"), (store) => store.write([taskRunFact()]));
    expect(second).toEqual({ written: 0, skipped: 1 });
    const listed = await using(await open("agent-c"), (store) => store.list("taskRun"));
    expect(listed.map((row) => row.author)).toEqual(["agent-a"]);
  });
};

/** What every FactStore does (store.ts), run against each implementation. */
export const factStoreContract = (name: string, fresh: Fresh): void => {
  describe(`${name}: the FactStore contract`, () => {
    describe("writing and reading", () => {
      writingAndReading(fresh);
      nullsAndTypes(fresh);
      smells(fresh);
      coordination(fresh);
    });
    describe("writing once", () => {
      writingOnce(fresh);
      exclusively(fresh);
    });
    describe("authors", () => {
      sharingBetweenAuthors(fresh);
    });
  });
};
