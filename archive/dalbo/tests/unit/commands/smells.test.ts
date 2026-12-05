import { describe, expect, it } from "vitest";
import { record } from "../../../src/commands/history.ts";
import { latestSmells, listSmells, smellValue } from "../../../src/commands/smells.ts";
import type { Fact } from "../../../src/facts/schema.ts";
import { factId } from "../../../src/facts/store.ts";
import { taskCountFact, taskRunFact } from "../../helpers/factStoreContract.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { RUN_REPORT, moonProjects, runReport } from "../../helpers/moon.ts";
import { resultFile } from "../../helpers/results.ts";

const P = "/repo/packages/p";
const NO_STORE = { store: undefined, author: undefined, relay: undefined };
const SMELLS = `${P}/.check/smells.json`;
const smellReport = JSON.stringify({
  diagnostics: [
    {
      severity: "warning",
      code: "eslint(max-lines-per-function)",
      message: "The async function `run2` has too many lines (37). Maximum allowed is 30.",
      filename: "src/a.ts",
      labels: [{ span: { offset: 1, length: 2, line: 17, column: 8 } }],
    },
    { severity: "warning" },
  ],
});

/** A store's facts after recording one lint task run with this moon status. */
const recorded = async (status: string): Promise<readonly Fact[]> => {
  const fake = fakeContext({
    files: {
      ...workspaceFiles(),
      [RUN_REPORT]: runReport([{ target: "p:lint", status }]),
      [`${P}/.check/lint.json`]: resultFile({ counts: { errors: 0, warnings: 0, smells: 2 } }),
      [SMELLS]: smellReport,
    },
    script: moonProjects({ p: P }),
  });
  await record(fake.ctx, P, NO_STORE);
  return [...fake.facts.stores.values()].flatMap((rows) =>
    [...rows.values()].map((row) => row.fact),
  );
};

describe("smellValue", () => {
  it("reads the measure from a smell's message, not from a name in it", () => {
    expect(smellValue("The function `run2` has too many lines (37). Maximum allowed is 30.")).toBe(
      37,
    );
    expect(smellValue("function has a complexity of 11. Maximum allowed is 8.")).toBe(11);
    expect(smellValue("Something else entirely")).toBeNull();
  });
});

describe("record: smells", () => {
  it("records each smell a lint run found, naming its task run", async () => {
    const facts = await recorded("passed");
    const run = facts.find((fact) => fact.type === "taskRun");
    expect(facts.filter((fact) => fact.type === "smell")).toEqual([
      {
        type: "smell",
        taskRun: run === undefined ? "" : factId(run),
        file: "src/a.ts",
        rule: "eslint(max-lines-per-function)",
        line: 17,
        column: 8,
        value: 37,
        message: "The async function `run2` has too many lines (37). Maximum allowed is 30.",
      },
      {
        type: "smell",
        taskRun: run === undefined ? "" : factId(run),
        file: "unknown",
        rule: "unknown",
        line: null,
        column: null,
        value: null,
        message: "unknown",
      },
    ]);
  });

  it("records no smells for a cache hit: the run it replays has them", async () => {
    expect((await recorded("cached")).filter((fact) => fact.type === "smell")).toEqual([]);
  });
});

const measured = (fields: Parameters<typeof taskRunFact>[0]) => {
  const run = taskRunFact({ task: "lint", project: "p", ...fields });
  return { run, id: factId(run) };
};
const stored = <T extends Fact>(fact: T) => {
  const { type: _type, ...body } = fact;
  return { ...body, id: factId(fact), author: null };
};
const smell = (taskRun: string, rule: string, value: number | null) =>
  stored({
    type: "smell",
    taskRun,
    file: "src/a.ts",
    rule,
    line: 1,
    column: 1,
    value,
    message: "m",
  } as const);

describe("latestSmells", () => {
  it("takes each project's latest lint run that measured smells, worst first", () => {
    const old = measured({ at: "2026-12-01T00:00:00" });
    const now = measured({ at: "2026-12-03T00:00:00" });
    const unmeasured = measured({ at: "2026-12-04T00:00:00" });
    const other = measured({ project: "q" });
    const notLint = measured({ task: "format", at: "2026-12-05T00:00:00" });
    const facts = {
      tasks: [old, now, unmeasured, other, notLint].map(({ run }) => stored(run)),
      counts: [old, now, other, notLint].map(({ id }) =>
        stored(taskCountFact({ taskRun: id, counter: "smells", value: 1 })),
      ),
      smells: [
        smell(old.id, "eslint(complexity)", 20),
        smell(now.id, "eslint(max-params)", 4),
        smell(now.id, "eslint(complexity)", 9),
        smell(now.id, "eslint(complexity)", null),
        smell(now.id, "eslint(complexity)", 12),
      ],
    };
    const [p, q] = latestSmells(facts);
    expect(p?.at).toBe("2026-12-03T00:00:00");
    expect(p?.smells.map((s) => [s.rule, s.value])).toEqual([
      ["eslint(complexity)", 12],
      ["eslint(complexity)", 9],
      ["eslint(complexity)", null],
      ["eslint(max-params)", 4],
    ]);
    expect(q).toMatchObject({ project: "q", smells: [] });
    expect(latestSmells(facts, "q").map((project) => project.project)).toEqual(["q"]);
  });
});

describe("listSmells", () => {
  it("reads the store, or refuses a store it can't open", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await listSmells(fake.ctx, P, NO_STORE)).toEqual({ success: true, data: [] });
    expect(await listSmells(fake.ctx, P, { ...NO_STORE, store: "evolu" })).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
  });
});
