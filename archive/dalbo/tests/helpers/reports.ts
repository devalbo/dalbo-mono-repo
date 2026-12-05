import { inStore } from "../../src/commands/facts.ts";
import type { Fact } from "../../src/facts/schema.ts";
import type { AnyReport, Report, ReportName } from "../../src/reports/schema.ts";
import { factId } from "../../src/facts/store.ts";
import { COORD_FACTS, MERGE_FACTS, SLOT_FACTS } from "./coordFacts.ts";
import {
  runEndedFact,
  runStartedFact,
  smellFact,
  taskCountFact,
  taskRunFact,
} from "./factStoreContract.ts";
import { type Fake, fakeContext, workspaceFiles } from "./fakeContext.ts";
import { moonProjects } from "./moon.ts";

/** "Now" for the report tests: five minutes after the fixtures' facts. */
export const REPORT_NOW = Date.parse("2026-12-03T10:05:00.000Z");

/**
 * A store with something in every section: a passed run with a real and a cached task and its
 * smells, a run going now, an aborted one, a slot held with one waiting, a hand-off waiting for
 * review, a slice being built, an agent, an unacked message, two beliefs, and a merge that passed
 * its check and landed; and an agent in another repo, which no report of this one shows.
 */
const MERGE = {
  ...MERGE_FACTS.mergeAttempt,
  tips: "c7/coord@abc1234",
  at: "2026-12-03T09:50:00.000Z",
};
const merged = (more: object) => ({ attempt: factId(MERGE), ...more });

const LINT = taskRunFact({ at: "2026-12-03T09:59:10.000Z", task: "lint", ms: 8000, cached: false });

export const RICH_FACTS: readonly Fact[] = [
  runStartedFact(),
  runEndedFact({ at: "2026-12-03T09:59:40.000Z" }),
  LINT,
  taskRunFact({
    at: "2026-12-03T09:59:20.000Z",
    task: "coverage",
    ms: 300,
    cached: true,
    realMs: 15_000,
  }),
  taskCountFact({ taskRun: factId(LINT), counter: "smells", value: 2 }),
  smellFact({ taskRun: factId(LINT) }),
  smellFact({ taskRun: factId(LINT), rule: "eslint(max-params)", value: 4, line: 2 }),
  runStartedFact({ pid: 4242, at: "2026-12-03T10:04:00.000Z" }),
  runStartedFact({ pid: 9, at: "2026-12-03T10:01:00.000Z" }),
  ...Object.values(COORD_FACTS),
  ...Object.values(SLOT_FACTS),
  {
    ...COORD_FACTS.belief,
    key: "deps",
    section: "Current status",
    statement: "deps are installed",
    confidence: "assumed",
    checked: null,
    seen: null,
    depends: null,
    at: "2026-12-03T09:00:00.000Z",
  },
  { ...COORD_FACTS.agentState, repo: "another-repo", agent: "clanker-c9" },
  MERGE,
  {
    ...MERGE_FACTS.mergeStage,
    ...merged({ state: "started", run: null, detail: null }),
    at: "2026-12-03T09:50:01.000Z",
  },
  {
    ...MERGE_FACTS.mergeStage,
    ...merged({ run: factId(runStartedFact()) }),
    at: "2026-12-03T09:59:41.000Z",
  },
  { ...MERGE_FACTS.mergeEnded, ...merged({ error: null }), at: "2026-12-03T09:59:45.000Z" },
  { ...MERGE_FACTS.mergeLanded, ...merged({ error: null }), at: "2026-12-03T10:00:30.000Z" },
];

/** A workspace whose store holds `facts`, at REPORT_NOW, with the run and the waiter alive. */
export const reportContext = async (facts: readonly Fact[] = RICH_FACTS): Promise<Fake> => {
  const fake = fakeContext({
    files: workspaceFiles(),
    clock: [REPORT_NOW],
    alive: [4242, 4343],
    script: moonProjects({ dalbo: "/repo/packages/dalbo", site: "/repo/apps/site" }),
  });
  await inStore(fake.ctx, "/repo", { kind: "sqlite", author: "clanker-1" }, (store) =>
    store.write(facts),
  );
  return fake;
};

const isReport = <N extends ReportName>(name: N, report: AnyReport): report is Report<N> =>
  report.report === name;

/** The report, as the one named: a test failure if it's another. */
export const reportOf = <N extends ReportName>(name: N, report: AnyReport): Report<N> => {
  if (!isReport(name, report)) {
    throw new Error(`expected the ${name} report, got ${report.report}`);
  }
  return report;
};
