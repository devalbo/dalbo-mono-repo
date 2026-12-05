import { z } from "zod";
import { beliefsData } from "./beliefsSchema.ts";
import { areasData } from "./areasSchema.ts";
import { roadmapData } from "./roadmapSchema.ts";
import { storeWhereSchema } from "../facts/storeWhere.ts";

/**
 * Report objects: what `dalbo report <name>` builds from the facts, before it's shown. The terminal
 * renders one; `--json` prints it as it is, for charts, graphs and status pages to read. Each has
 * a Zod schema, the only definition, and `dalbo report schema <name>` prints it as JSON Schema, so a
 * page can check what it reads.
 *
 * The shapes are chart-ready: a `Series` is points of an x (a time, ISO) and a y (a number, or null
 * for a gap), with its unit. A `level` says how a status page should colour a section.
 */
export const REPORT_VERSION = 1;

export const LEVELS = ["ok", "warn", "bad", "idle"] as const;
const level = z.enum(LEVELS);
export type Level = z.infer<typeof level>;

const point = z.strictObject({ x: z.string(), y: z.number().nullable() });
const series = z.strictObject({
  name: z.string(),
  unit: z.enum(["ms", "count", "ratio"]),
  points: z.array(point),
});
export type Series = z.infer<typeof series>;
const ms = z.number().int().nonnegative();
const count = z.number().int().nonnegative();
const at = z.string();

/**
 * Everything at a glance: the store it read, runs, slots, hand-offs, slices, agents and unread
 * messages.
 */
const statusData = z.strictObject({
  level,
  /** The store it read: its folder, the repo id that named it, and its kind. */
  store: storeWhereSchema,
  runs: z.strictObject({
    level,
    running: z.array(
      z.strictObject({
        id: z.string(),
        owner: z.string(),
        worktree: z.string(),
        at,
        elapsedMs: ms,
      }),
    ),
    last: z
      .strictObject({
        id: z.string(),
        owner: z.string(),
        state: z.string(),
        at,
        durationMs: ms.nullable(),
      })
      .nullable(),
    aborted: count,
  }),
  slots: z.strictObject({
    level,
    resources: z.array(
      z.strictObject({
        resource: z.string(),
        slots: count,
        held: count,
        waiting: count,
        holders: z.array(z.string()),
      }),
    ),
  }),
  handOffs: z.strictObject({ level, waiting: count, changesRequested: count }),
  slices: z.strictObject({ byState: z.array(z.strictObject({ state: z.string(), count })) }),
  agents: z.array(
    z.strictObject({
      agent: z.string(),
      state: z.string().nullable(),
      slice: z.string().nullable(),
      at: at.nullable(),
    }),
  ),
  unacked: z.array(z.strictObject({ agent: z.string(), count })),
  /**
   * The merge check: attempts with no end on record, passed ones not landed yet, and how the last
   * ended; warn when the last failed or one waits to land.
   */
  merges: z.strictObject({
    level,
    unfinished: count,
    toLand: count,
    last: z.string().nullable(),
  }),
  /**
   * The beliefs held: `unsure` counts the assumed, `moved` those with a dependency that moved since
   * they were stated; warn when any has (design/014).
   */
  beliefs: z.strictObject({ level, count, unsure: count, moved: count }),
});

/** Each agent: what it's doing, its roles, and what it holds, runs, waits on and hasn't read. */
const agentsData = z.strictObject({
  agents: z.array(
    z.strictObject({
      agent: z.string(),
      state: z.string().nullable(),
      slice: z.string().nullable(),
      branch: z.string().nullable(),
      note: z.string().nullable(),
      at: at.nullable(),
      /** How long since it last set its state. */
      sinceMs: ms.nullable(),
      roles: z.array(z.string()),
      running: z.array(z.string()),
      holding: z.array(z.string()),
      handOffsOpen: count,
      unacked: count,
    }),
  ),
  byState: z.array(z.strictObject({ state: z.string(), count })),
});

/** Every run in the window: a row each, the outcomes counted, and series to chart. */
const runsData = z.strictObject({
  runs: z.array(
    z.strictObject({
      id: z.string(),
      at,
      owner: z.string(),
      state: z.string(),
      durationMs: ms.nullable(),
      tasks: count,
      cached: count,
      savedMs: ms.nullable(),
      complete: z.boolean(),
    }),
  ),
  outcomes: z.array(z.strictObject({ state: z.string(), count })),
  series: z.array(series),
});

/** Each project × task: its real runs' times (cache hits apart), and their trend. */
const tasksData = z.strictObject({
  tasks: z.array(
    z.strictObject({
      project: z.string(),
      task: z.string(),
      runs: count,
      cached: count,
      medianMs: ms.nullable(),
      p95Ms: ms.nullable(),
      lastMs: ms.nullable(),
      trend: series,
    }),
  ),
});

/** Each project's smells: the latest count, by rule, and the count over its lint runs. */
const smellsData = z.strictObject({
  projects: z.array(
    z.strictObject({
      project: z.string(),
      latest: count,
      byRule: z.array(z.strictObject({ rule: z.string(), count })),
      trend: series,
    }),
  ),
});

/**
 * Every event agents and runs made, oldest first, and the links between them: enough to draw a
 * timeline, a sequence diagram, or a graph. Each event has its time, its kind (its fact's type),
 * who did it (`agent`), who it was to (`to`), its slice, and the fact's own fields.
 */
const traceData = z.strictObject({
  agents: z.array(z.string()),
  events: z.array(
    z.strictObject({
      id: z.string(),
      at,
      kind: z.string(),
      author: z.string().nullable(),
      agent: z.string().nullable(),
      to: z.string().nullable(),
      slice: z.string().nullable(),
      fact: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
    }),
  ),
  /**
   * `from` points at `to`: replies-to, acks, reviews, ends, served, releases, renews; and for merges:
   * merges (an attempt to the hand-offs it merges), stage-of, ran (a stage to its check run), lands.
   */
  links: z.array(z.strictObject({ from: z.string(), to: z.string(), kind: z.string() })),
});

/** Each merge attempt: what it merged onto what, each stage's times, how it ended, and its landing. */
const mergesData = z.strictObject({
  attempts: z.array(
    z.strictObject({
      id: z.string(),
      at,
      by: z.string().nullable(),
      message: z.string(),
      onto: z.string().nullable(),
      tips: z.array(z.strictObject({ branch: z.string(), tip: z.string() })),
      /** Its number on this main with these tips: 2 is the second try. Null: refused before. */
      attempt: count.nullable(),
      stages: z.array(
        z.strictObject({
          stage: z.string(),
          /** started (still going, or it never said), passed or failed. */
          state: z.string(),
          startedAt: at,
          endedAt: at.nullable(),
          ms: ms.nullable(),
          run: z.string().nullable(),
          detail: z.string().nullable(),
        }),
      ),
      /** passed, failed, or unfinished (no end on record: still going, or it was killed). */
      outcome: z.string(),
      error: z.string().nullable(),
      endedAt: at.nullable(),
      ms: ms.nullable(),
      merge: z.string().nullable(),
      record: z.string().nullable(),
      landed: z.strictObject({ at, main: z.string() }).nullable(),
      /** The hand-offs it merges: those whose branch and head are among its tips. */
      handOffs: z.array(z.string()),
    }),
  ),
  outcomes: z.array(z.strictObject({ outcome: z.string(), count })),
  /** Each attempt's whole time, and its check's, oldest first. */
  series: z.array(series),
});

const envelope = <N extends string, D extends z.ZodType>(name: N, data: D) =>
  z.strictObject({
    report: z.literal(name),
    version: z.literal(REPORT_VERSION),
    generatedAt: z.iso.datetime(),
    /** The window's start, or null for all history. */
    since: z.iso.datetime().nullable(),
    /** The repo it's about (its moniker), or null for every repo in the store. */
    repo: z.string().nullable(),
    data,
  });

export const REPORT_SCHEMAS = {
  status: envelope("status", statusData),
  runs: envelope("runs", runsData),
  tasks: envelope("tasks", tasksData),
  smells: envelope("smells", smellsData),
  agents: envelope("agents", agentsData),
  beliefs: envelope("beliefs", beliefsData),
  trace: envelope("trace", traceData),
  merges: envelope("merges", mergesData),
  roadmap: envelope("roadmap", roadmapData),
  areas: envelope("areas", areasData),
} as const;

export type ReportName = keyof typeof REPORT_SCHEMAS;
export const REPORT_NAMES = [
  "status",
  "runs",
  "tasks",
  "smells",
  "agents",
  "beliefs",
  "trace",
  "merges",
  "roadmap",
  "areas",
] as const satisfies readonly ReportName[];
export const reportNameSchema = z.enum(REPORT_NAMES);
export type Report<N extends ReportName> = z.infer<(typeof REPORT_SCHEMAS)[N]>;
export type ReportData<N extends ReportName> = Report<N>["data"];
export type AnyReport = { [N in ReportName]: Report<N> }[ReportName];

/** A report's schema as JSON Schema, for a page that reads `--json`. */
export const jsonSchemaOf = (name: ReportName): unknown => z.toJSONSchema(REPORT_SCHEMAS[name]);
