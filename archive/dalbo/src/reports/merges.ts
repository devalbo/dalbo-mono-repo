import type { Stored } from "../facts/schema.ts";
import { between, inWindow, type ReportFacts } from "./facts.ts";
import type { ReportData, Series } from "./schema.ts";

type Merges = ReportData<"merges">;
type Attempt = Merges["attempts"][number];

const oldestFirst = <R extends { readonly at: string; readonly id: string }>(a: R, b: R) =>
  a.at.localeCompare(b.at) || a.id.localeCompare(b.id);

/** `branch@sha branch@sha` as tips. */
export const tipsOf = (text: string | null): Attempt["tips"] =>
  (text ?? "")
    .split(" ")
    .filter((each) => each !== "")
    .map((each) => {
      const at = each.lastIndexOf("@");
      return { branch: each.slice(0, at), tip: each.slice(at + 1) };
    });

/** Each stage of an attempt, in the order it started: its last state, and its start and end. */
const stagesOf = (steps: readonly Stored<"mergeStage">[]): Attempt["stages"] => {
  const stages = new Map<
    string,
    { first: Stored<"mergeStage">; last: Stored<"mergeStage"> | null }
  >();
  for (const step of steps.toSorted(oldestFirst)) {
    const seen = stages.get(step.stage);
    stages.set(
      step.stage,
      seen === undefined ? { first: step, last: null } : { ...seen, last: step },
    );
  }
  return [...stages].map(([stage, { first, last }]) => ({
    stage,
    state: (last ?? first).state,
    startedAt: first.at,
    endedAt: last?.at ?? null,
    ms: last === null ? null : between(first.at, last.at),
    run: last?.run ?? first.run,
    detail: last?.detail ?? first.detail,
  }));
};

/** Each attempt's stage steps, gathered by its id. */
const byAttempt = (rows: readonly Stored<"mergeStage">[]) => {
  const map = new Map<string, Stored<"mergeStage">[]>();
  for (const row of rows) {
    map.set(row.attempt, [...(map.get(row.attempt) ?? []), row]);
  }
  return map;
};

/** The hand-offs among its tips: same branch, handed off at that tip. */
export const handOffsOf = (facts: ReportFacts, tips: Attempt["tips"]): string[] =>
  facts.handOff
    .filter((handOff) =>
      tips.some((tip) => tip.branch === handOff.branch && tip.tip.startsWith(handOff.head)),
    )
    .map((handOff) => handOff.id);

/** One attempt, as its facts tell it. */
const attemptOf = (
  facts: ReportFacts,
  attempt: Stored<"mergeAttempt">,
  related: {
    readonly steps: readonly Stored<"mergeStage">[];
    readonly ended: Stored<"mergeEnded"> | undefined;
    readonly landed: Attempt["landed"] | undefined;
  },
): Attempt => {
  const { ended, landed } = related;
  const tips = tipsOf(attempt.tips);
  return {
    id: attempt.id,
    at: attempt.at,
    by: attempt.author,
    message: attempt.message,
    onto: attempt.onto,
    tips,
    attempt: attempt.attempt,
    stages: stagesOf(related.steps),
    outcome: ended?.outcome ?? "unfinished",
    error: ended?.error ?? null,
    endedAt: ended?.at ?? null,
    ms: ended === undefined ? null : between(attempt.at, ended.at),
    merge: ended?.merge ?? null,
    record: ended?.record ?? null,
    landed: landed ?? null,
    handOffs: handOffsOf(facts, tips),
  };
};

/** Each attempt's whole time and its check's, oldest first; a gap where it has none. */
const mergeSeries = (attempts: readonly Attempt[]): Series[] => {
  const charted = attempts.toSorted(oldestFirst);
  return [
    {
      name: "attempt",
      unit: "ms",
      points: charted.map((each) => ({ x: each.at, y: each.ms })),
    },
    {
      name: "check",
      unit: "ms",
      points: charted.map((each) => ({
        x: each.at,
        y: each.stages.find((stage) => stage.stage === "check")?.ms ?? null,
      })),
    },
  ];
};

/** Every merge attempt in the window, newest first, with its stages, outcome and landing. */
export const buildMerges = (facts: ReportFacts, since: number | null): Merges => {
  const steps = byAttempt(facts.mergeStage);
  const ended = new Map(facts.mergeEnded.map((end) => [end.attempt, end]));
  const landed = new Map(
    facts.mergeLanded
      .filter((land) => land.outcome === "landed")
      .flatMap((land) =>
        land.attempt === null || land.main === null
          ? []
          : [[land.attempt, { at: land.at, main: land.main }] as const],
      ),
  );
  const attempts = facts.mergeAttempt
    .filter((attempt) => inWindow(attempt.at, since))
    .map((attempt) =>
      attemptOf(facts, attempt, {
        steps: steps.get(attempt.id) ?? [],
        ended: ended.get(attempt.id),
        landed: landed.get(attempt.id),
      }),
    )
    .toSorted((a, b) => oldestFirst(b, a));
  const outcomes = new Map<string, number>();
  for (const attempt of attempts) {
    outcomes.set(attempt.outcome, (outcomes.get(attempt.outcome) ?? 0) + 1);
  }
  return {
    attempts,
    outcomes: [...outcomes]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([outcome, count]) => ({ outcome, count })),
    series: mergeSeries(attempts),
  };
};

/** The status report's line on merges. */
export const mergesSection = (facts: ReportFacts): ReportData<"status">["merges"] => {
  const { attempts } = buildMerges(facts, null);
  const unfinished = attempts.filter((each) => each.outcome === "unfinished").length;
  const toLand = attempts.filter((each) => each.outcome === "passed" && each.landed === null);
  const last = attempts.find((each) => each.outcome !== "unfinished")?.outcome ?? null;
  const level = (): ReportData<"status">["merges"]["level"] => {
    if (attempts.length === 0) {
      return "idle";
    }
    return last === "failed" || toLand.length > 0 ? "warn" : "ok";
  };
  return { level: level(), unfinished, toLand: toLand.length, last };
};
