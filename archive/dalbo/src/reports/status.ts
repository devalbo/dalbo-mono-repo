import { inboxOf, viewMessages } from "../commands/comms.ts";
import { summarizeRuns, type RunSummary } from "../commands/runs.ts";
import { viewSlices } from "../commands/slices.ts";
import { viewResources } from "../commands/slotView.ts";
import { viewHandOffs } from "../commands/handOffs.ts";
import { viewAgents } from "../commands/team.ts";
import { between, inWindow, type ReportFacts, type ReportHere } from "./facts.ts";
import type { Level, ReportData } from "./schema.ts";
import { mergesSection } from "./merges.ts";
import { beliefsSection } from "./team.ts";

type Status = ReportData<"status">;

const SEVERITY: readonly Level[] = ["idle", "ok", "warn", "bad"];

/** The most severe of these levels. */
export const worst = (levels: readonly Level[]): Level =>
  levels.reduce<Level>(
    (most, each) => (SEVERITY.indexOf(each) > SEVERITY.indexOf(most) ? each : most),
    "idle",
  );

/** A run's level: passed is ok, unfinished elsewhere a warning, anything else bad. */
const runLevel = (state: RunSummary["state"]): Level => {
  if (state === "passed" || state === "running") {
    return "ok";
  }
  return state === "unfinished" ? "warn" : "bad";
};

const runsSection = (
  facts: ReportFacts,
  here: ReportHere,
  since: number | null,
): Status["runs"] => {
  const runs = summarizeRuns(
    { started: facts.runStarted, ended: facts.runEnded, tasks: facts.taskRun },
    here,
  );
  const ends = new Map(facts.runEnded.map((end) => [end.run, end]));
  const done = runs.find((run) => run.state !== "running");
  const end = done === undefined ? undefined : ends.get(done.id);
  const running = runs.filter((run) => run.state === "running");
  const aborted = runs.filter((run) => run.state === "aborted" && inWindow(run.at, since)).length;
  const levels = [
    ...(done === undefined ? [] : [runLevel(done.state)]),
    ...(running.length > 0 ? ["ok" as const] : []),
    ...(aborted > 0 ? ["warn" as const] : []),
  ];
  return {
    level: worst(levels),
    running: running.map((run) => ({
      id: run.id,
      owner: run.owner,
      worktree: run.worktree,
      at: run.at,
      elapsedMs: between(run.at, here.now),
    })),
    last:
      done === undefined
        ? null
        : {
            id: done.id,
            owner: done.owner,
            state: done.state,
            at: done.at,
            durationMs: end === undefined ? null : between(done.at, end.at),
          },
    aborted,
  };
};

const slotsSection = (facts: ReportFacts, here: ReportHere): Status["slots"] => {
  const views = viewResources(facts, { ...here, now: new Date(here.now).toISOString() });
  const resources = views.map((view) => ({
    resource: view.resource,
    slots: view.slots,
    held: view.held.length,
    waiting: view.waiters.length,
    holders: view.held.map((claim) => claim.holder),
  }));
  const busy = resources.some((each) => each.waiting > 0);
  return { level: resources.length === 0 ? "idle" : busy ? "warn" : "ok", resources };
};

const handOffsSection = (facts: ReportFacts): Status["handOffs"] => {
  const open = viewHandOffs(facts, true);
  const waiting = open.filter((view) => view.verdict === null).length;
  const changesRequested = open.length - waiting;
  return { level: open.length === 0 ? "idle" : "warn", waiting, changesRequested };
};

/** Each agent with messages it hasn't acked: every agent that set a state, sent or was sent one. */
const unackedOf = (facts: ReportFacts): Status["unacked"] => {
  const messages = viewMessages(facts);
  const agents = new Set([
    ...facts.agentState.map((each) => each.agent),
    ...messages.flatMap((message) => [message.from, message.to]),
  ]);
  agents.delete("all");
  return [...agents]
    .toSorted()
    .map((agent) => ({ agent, count: inboxOf(messages, agent).length }))
    .filter((each) => each.count > 0);
};

/** How many slices are in each state, by state; a slice with none is `unset`. */
const slicesSection = (facts: ReportFacts): Status["slices"] => {
  const states = new Map<string, number>();
  for (const view of viewSlices(facts)) {
    const state = view.state ?? "unset";
    states.set(state, (states.get(state) ?? 0) + 1);
  }
  return {
    byState: [...states]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([state, count]) => ({ state, count })),
  };
};

/** Everything at a glance, for `dalbo status` and a status page, with the store it was read from. */
export const buildStatus = (facts: ReportFacts, here: ReportHere, since: number | null): Status => {
  const runs = runsSection(facts, here, since);
  const slots = slotsSection(facts, here);
  const handOffs = handOffsSection(facts);
  const beliefs = beliefsSection(facts, here);
  const merges = mergesSection(facts);
  return {
    level: worst([runs.level, slots.level, handOffs.level, merges.level, beliefs.level]),
    store: here.store,
    runs,
    slots,
    handOffs,
    slices: slicesSection(facts),
    agents: viewAgents(facts).map(({ agent, state, slice, at }) => ({ agent, state, slice, at })),
    unacked: unackedOf(facts),
    merges,
    beliefs,
  };
};
