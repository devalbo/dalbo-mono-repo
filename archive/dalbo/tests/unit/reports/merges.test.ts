import { describe, expect, it } from "vitest";
import { buildReport } from "../../../src/commands/report.ts";
import { renderReport } from "../../../src/cli/renderReport.ts";
import { mergesText, traceText } from "../../../src/cli/renderTeam.ts";
import type { Fact, FactOf } from "../../../src/facts/schema.ts";
import { factId } from "../../../src/facts/store.ts";
import type { ReportName } from "../../../src/reports/schema.ts";
import { as, dataOf } from "../../helpers/coord.ts";
import { COORD_FACTS, MERGE_FACTS } from "../../helpers/coordFacts.ts";
import { runStartedFact } from "../../helpers/factStoreContract.ts";
import { reportContext, reportOf } from "../../helpers/reports.ts";

const report = async <N extends ReportName>(name: N, facts: readonly Fact[]) => {
  const { ctx } = await reportContext(facts);
  const ask = { name, since: undefined, project: undefined, repo: undefined };
  return reportOf(name, dataOf(await buildReport(ctx, "/repo", as(), ask)));
};

const RUN = runStartedFact();

const attempt = (
  at: string,
  more: Partial<FactOf<"mergeAttempt">> = {},
): FactOf<"mergeAttempt"> => ({
  ...MERGE_FACTS.mergeAttempt,
  tips: "c7/coord@abc1234def other@ff00",
  at,
  ...more,
});

const step = (
  of: Fact,
  stage: FactOf<"mergeStage">["stage"],
  state: FactOf<"mergeStage">["state"],
  at: string,
  more: Partial<FactOf<"mergeStage">> = {},
): FactOf<"mergeStage"> => ({
  type: "mergeStage",
  attempt: factId(of),
  stage,
  state,
  run: null,
  detail: null,
  at,
  ...more,
});

const ended = (of: Fact, at: string, error: string | null): FactOf<"mergeEnded"> => ({
  type: "mergeEnded",
  attempt: factId(of),
  outcome: error === null ? "passed" : "failed",
  error,
  merge: error === null ? "m1" : null,
  record: error === null ? "rec1" : null,
  at,
});

const landed = (of: Fact | null, more: Partial<FactOf<"mergeLanded">> = {}) => ({
  ...MERGE_FACTS.mergeLanded,
  attempt: of === null ? null : factId(of),
  error: null,
  main: "rec1",
  at: "2026-12-03T09:01:00.000Z",
  ...more,
});

const FIRST = attempt("2026-12-03T09:00:00.000Z");
const SECOND = attempt("2026-12-03T09:30:00.000Z", { attempt: 2 });
const REFUSED = attempt("2026-12-03T09:40:00.000Z", { onto: null, tips: null, attempt: null });

/** A landed attempt, a second that failed in its check, and one refused before it began. */
const MERGES: readonly Fact[] = [
  RUN,
  COORD_FACTS.handOff,
  FIRST,
  step(FIRST, "build", "started", "2026-12-03T09:00:01.000Z"),
  step(FIRST, "build", "passed", "2026-12-03T09:00:02.000Z", { detail: "m1" }),
  step(FIRST, "check", "started", "2026-12-03T09:00:03.000Z"),
  step(FIRST, "check", "passed", "2026-12-03T09:00:13.000Z", { run: factId(RUN) }),
  ended(FIRST, "2026-12-03T09:00:20.000Z", null),
  landed(FIRST),
  landed(null, { outcome: "refused", error: "not ahead", main: null }),
  SECOND,
  step(SECOND, "check", "started", "2026-12-03T09:30:01.000Z"),
  ended(SECOND, "2026-12-03T09:31:00.000Z", "check failed"),
  REFUSED,
];

describe("the merges report", () => {
  it("gives each attempt newest first, with its outcome, landing and hand-offs", async () => {
    const merges = await report("merges", MERGES);
    const [refused, second, first] = merges.data.attempts;
    expect(refused).toMatchObject({ outcome: "unfinished", tips: [], attempt: null, ms: null });
    expect(second).toMatchObject({
      outcome: "failed",
      error: "check failed",
      ms: 60_000,
      landed: null,
      stages: [{ stage: "check", state: "started", endedAt: null, ms: null }],
    });
    expect(first).toMatchObject({
      by: "clanker-1",
      outcome: "passed",
      ms: 20_000,
      merge: "m1",
      record: "rec1",
      tips: [
        { branch: "c7/coord", tip: "abc1234def" },
        { branch: "other", tip: "ff00" },
      ],
      landed: { at: "2026-12-03T09:01:00.000Z", main: "rec1" },
      handOffs: [factId(COORD_FACTS.handOff)],
    });
  });
});

describe("the merges report: stages and counts", () => {
  it("gives each stage's start, end and time, the run its check made, and the counts", async () => {
    const merges = await report("merges", MERGES);
    expect(merges.data.attempts[2]?.stages).toEqual([
      {
        stage: "build",
        state: "passed",
        startedAt: "2026-12-03T09:00:01.000Z",
        endedAt: "2026-12-03T09:00:02.000Z",
        ms: 1000,
        run: null,
        detail: "m1",
      },
      {
        stage: "check",
        state: "passed",
        startedAt: "2026-12-03T09:00:03.000Z",
        endedAt: "2026-12-03T09:00:13.000Z",
        ms: 10_000,
        run: factId(RUN),
        detail: null,
      },
    ]);
    expect(merges.data.outcomes).toEqual([
      { outcome: "failed", count: 1 },
      { outcome: "passed", count: 1 },
      { outcome: "unfinished", count: 1 },
    ]);
    expect(merges.data.series.map((series) => series.points.map((point) => point.y))).toEqual([
      [20_000, 60_000, null],
      [10_000, null, null],
    ]);
  });
});

describe("the merges report: edges and printing", () => {
  it("is printed one attempt a line, or says there are none", async () => {
    const text = renderReport(await report("merges", MERGES));
    expect(text).toContain("landed");
    expect(text).toContain("check:started");
    expect(text).toContain("outcomes: failed 1, passed 1, unfinished 1");
    expect(renderReport(await report("merges", []))).toBe("no merge attempts");
  });

  it("orders attempts at the same time by id, and lands only a landing with its main", async () => {
    const twin = attempt(FIRST.at, { message: "twin" });
    const merges = await report("merges", [FIRST, twin, landed(twin, { main: null })]);
    const ids = [factId(FIRST), factId(twin)].toSorted().toReversed();
    expect(merges.data.attempts.map((each) => each.id)).toEqual(ids);
    expect(merges.data.attempts.map((each) => each.landed)).toEqual([null, null]);
  });
});

describe("the merges report: printing nothing in particular", () => {
  it("prints a dash for an attempt with no author or tips, and for an event with no agent", () => {
    const text = mergesText({
      attempts: [
        {
          id: "a",
          at: FIRST.at,
          by: null,
          message: "m",
          onto: null,
          tips: [],
          attempt: null,
          stages: [],
          outcome: "unfinished",
          error: null,
          endedAt: null,
          ms: null,
          merge: null,
          record: null,
          landed: null,
          handOffs: [],
        },
      ],
      outcomes: [],
      series: [],
    });
    expect(text.split("\n")[0]).toContain("-  -");
    const event = { id: "e", at: FIRST.at, kind: "belief", author: null, agent: null, to: null };
    const events = [
      { ...event, slice: null, fact: {} },
      { ...event, id: "f", kind: "message", to: "all", slice: null, fact: {} },
    ];
    const lines = traceText({ agents: [], events, links: [] }).split("\n");
    expect(lines[0]).toContain("belief   -");
    expect(lines[1]).toContain("message  - → all");
  });
});

describe("the status report's merges", () => {
  it("is idle with no attempts, ok when the last passed and landed", async () => {
    expect((await report("status", [])).data.merges).toEqual({
      level: "idle",
      unfinished: 0,
      toLand: 0,
      last: null,
    });
    const ok = MERGES.slice(0, 9);
    expect((await report("status", ok)).data.merges).toMatchObject({ level: "ok", last: "passed" });
  });

  it("warns when the last failed, or one that passed waits to land", async () => {
    const status = await report("status", MERGES);
    expect(status.data.merges).toEqual({ level: "warn", unfinished: 1, toLand: 0, last: "failed" });
    expect(renderReport(status)).toContain("merges    0 to land, 1 unfinished; last failed");
    const waiting = await report("status", MERGES.slice(0, 8));
    expect(waiting.data.merges).toMatchObject({ level: "warn", toLand: 1 });
  });
});

describe("the trace's merges", () => {
  it("links each stage, end and landing to its attempt, a check to its run, an attempt to its hand-offs", async () => {
    const trace = await report("trace", MERGES);
    const kinds = new Set(trace.data.links.map((link) => link.kind));
    expect([...kinds].toSorted()).toEqual(["ends", "lands", "merges", "ran", "stage-of"]);
    expect(trace.data.links).toContainEqual({
      from: factId(FIRST),
      to: factId(COORD_FACTS.handOff),
      kind: "merges",
    });
    const stage = trace.data.events.find((event) => event.kind === "mergeStage");
    expect(stage?.agent).toBe("clanker-1");
    const orphan = step(REFUSED, "build", "started", REFUSED.at, { attempt: "gone" });
    const end = { ...ended(REFUSED, REFUSED.at, "killed"), attempt: "gone" };
    const alone = await report("trace", [orphan, end]);
    expect(alone.data.events.map((event) => event.agent)).toEqual(["clanker-1", "clanker-1"]);
  });
});
