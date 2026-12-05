import { gitNowOf } from "./beliefEvidence.ts";
import type { Context } from "../adapters/ports.ts";
import { reportFactsIn } from "../reports/facts.ts";
import { buildRuns, buildSmells, buildTasks } from "../reports/history.ts";
import {
  type AnyReport,
  REPORT_SCHEMAS,
  REPORT_VERSION,
  reportNameSchema,
  type ReportName,
} from "../reports/schema.ts";
import { buildStatus } from "../reports/status.ts";
import { buildAgents, buildBeliefs } from "../reports/team.ts";
import { buildMerges } from "../reports/merges.ts";
import { buildRoadmap } from "../reports/roadmap.ts";
import { buildAreas } from "../reports/areas.ts";
import { projectRootsOf } from "./areas.ts";
import { buildTrace } from "../reports/trace.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/** A unit of `--since`, in ms: minutes, hours, or else days. */
const unitMs = (unit: string): number => {
  if (unit === "m") {
    return 60_000;
  }
  return unit === "h" ? 3_600_000 : 86_400_000;
};

/** `--since`: `7d`, `24h`, `30m`, or a date; the window's start in ms. Without one, `fallback`. */
export const sinceOf = (
  text: string | undefined,
  now: number,
  fallback: number | null,
): CommandResult<number | null> => {
  if (text === undefined) {
    return succeeded(fallback);
  }
  if (/^\d+[mhd]$/u.test(text)) {
    return succeeded(now - Number(text.slice(0, -1)) * unitMs(text.slice(-1)));
  }
  const date = Date.parse(text);
  return Number.isNaN(date)
    ? failed("SINCE_INVALID", `--since ${text}: give 30m, 24h, 7d, or a date`)
    : succeeded(date);
};

/** What `dalbo report` is asked for. */
export interface ReportAsk {
  readonly name: string | undefined;
  readonly since: string | undefined;
  readonly project: string | undefined;
  /** `--repo`: another repo's moniker, or `all`; this repo's when not given. */
  readonly repo?: string | undefined;
  /** `--agent`, `--slice`: narrow a trace to one agent (doing or receiving), or one slice. */
  readonly agent?: string | undefined;
  readonly slice?: string | undefined;
}

/** The status page looks back a day for aborted runs; the history reports, at everything. */
const DAY = 86_400_000;

/**
 * `dalbo report <name>`: the report, built from the store's facts and **checked against its
 * contract** (reports/schema.ts) before anything shows it. A report the contract refuses is a bug
 * in its builder, so it throws rather than reaching a chart in a shape the chart didn't agree to.
 */
export const buildReport = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  ask: ReportAsk,
): Promise<CommandResult<AnyReport>> => {
  const name = reportNameSchema.safeParse(ask.name);
  if (!name.success) {
    return Promise.resolve(
      failed(
        "REPORT_UNKNOWN",
        `report ${String(ask.name)}: use one of ${reportNameSchema.options.join(", ")}`,
      ),
    );
  }
  const now = ctx.now();
  const since = sinceOf(ask.since, now, name.data === "status" ? now - DAY : null);
  if (!since.success) {
    return Promise.resolve(since);
  }
  return withStore(ctx, from, args, async (store, thisRepo, where) => {
    const repo = ask.repo === "all" ? null : (ask.repo ?? thisRepo);
    const facts = await reportFactsIn(store, repo);
    const git = await gitNowOf(ctx, from, facts.belief);
    const roots =
      name.data === "areas" ? await projectRootsOf(ctx, from) : new Map<string, string>();
    const here = {
      machine: ctx.env.machine,
      isAlive: ctx.processes.isAlive,
      now,
      git,
      roots,
      store: where,
    };
    const data = dataOf(name.data, facts, here, since.data, ask);
    return checked(name.data, {
      report: name.data,
      version: REPORT_VERSION,
      generatedAt: new Date(now).toISOString(),
      since: since.data === null ? null : new Date(since.data).toISOString(),
      repo,
      data,
    });
  });
};

const dataOf = (
  name: ReportName,
  facts: Awaited<ReturnType<typeof reportFactsIn>>,
  here: Parameters<typeof buildStatus>[1],
  since: number | null,
  ask: ReportAsk,
): unknown => {
  const { project } = ask;
  if (name === "status") {
    return buildStatus(facts, here, since);
  }
  if (name === "runs") {
    return buildRuns(facts, here, since);
  }
  if (name === "agents") {
    return buildAgents(facts, here);
  }
  if (name === "beliefs") {
    return buildBeliefs(facts, here);
  }
  if (name === "merges") {
    return buildMerges(facts, since);
  }
  if (name === "roadmap") {
    return buildRoadmap(facts, ask.agent);
  }
  if (name === "areas") {
    return buildAreas(facts, here.roots, since);
  }
  if (name === "trace") {
    return buildTrace(facts, since, { agent: ask.agent, slice: ask.slice });
  }
  return name === "tasks" ? buildTasks(facts, since, project) : buildSmells(facts, since, project);
};

/** The report, as its contract parses it: anything else throws. */
export const checked = (name: ReportName, report: unknown): AnyReport =>
  REPORT_SCHEMAS[name].parse(report);
