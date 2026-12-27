import { defaultBranded, type Inferred } from "dalbo-brands";
import { agentSchema, durationMsSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-042a: `dalbo monitor`. By cl-albo1, 2026-12-23. In `packages/dalbo/src/monitor/`. A monitor is two small files beside
 * the stores and no row, so it changes no store's format.
 */

/** Which monitor: made as it starts, and what `resume` names. */
export const monitorIdSchema = defaultBranded(
  "MonitorId",
  z.string().regex(/^[A-Za-z0-9_-]{8}$/u),
).schema();
export type MonitorId = Inferred<typeof monitorIdSchema>;

/** `--for`, as typed: minutes or hours, a day at most. Always given: nothing is assumed. */
export const monitorForSchema = defaultBranded(
  "MonitorFor",
  z
    .string()
    .regex(/^[1-9]\d{0,3}[mh]$/u, "minutes or hours, as 45m or 2h")
    .refine(
      (typed) => Number(typed.slice(0, -1)) * (typed.endsWith("h") ? 60 : 1) <= 24 * 60,
      "a day at most",
    ),
).schema();
export type MonitorFor = Inferred<typeof monitorForSchema>;

/** `--wakes`: how many times it may wake its clanker before its time is up. Left out, the workspace config's. */
export const wakesSchema = defaultBranded("MonitorWakes", z.int().min(1).max(100)).schema();
/** How many it has, none at first. */
export const wokenSchema = defaultBranded("MonitorWoken", z.int().nonnegative()).schema();

/** Where it is, by its own writing. */
export const monitorStateSchema = z.discriminatedUnion("is", [
  /** Looking, in a process of its own. */
  z.strictObject({ is: z.literal("waiting"), since: timestampSchema }),
  /** It woke its clanker, who's at work, and may be resumed: the only state that can. */
  z.strictObject({ is: z.literal("working"), since: timestampSchema }),
  z.strictObject({
    is: z.literal("ended"),
    at: timestampSchema,
    how: z.enum(["last-wake", "time-up", "gave-up"]),
  }),
]);

/** `monitors/<id>.json`: written by the monitor alone. */
export const monitorSchema = z
  .strictObject({
    id: monitorIdSchema,
    agent: agentSchema,
    startedAt: timestampSchema,
    until: timestampSchema,
    wakes: wakesSchema,
    woken: wokenSchema,
    lookedAt: timestampSchema,
    state: monitorStateSchema,
  })
  .refine(({ wakes, woken }) => woken <= wakes, "woken more often than it may");
export type Monitor = Inferred<typeof monitorSchema>;

/**
 * `monitors/<id>.stop.json`: written by whoever stops it, and never by a look, so a stop can't be written over. Once it's
 * there the monitor is stopped, whatever its own file says.
 */
export const monitorStopSchema = z.strictObject({
  id: monitorIdSchema,
  at: timestampSchema,
  by: agentSchema,
  from: z.enum(["stop-command", "signal", "screen"]),
});
export type MonitorStop = Inferred<typeof monitorStopSchema>;

/** `lost`: it says it's waiting, and hasn't looked for longer than it should: killed, so stopped (devalbo). */
export const monitorStandingSchema = z.enum(["waiting", "working", "ended", "stopped", "lost"]);
export type StandingOf = (
  monitor: Monitor,
  stop: MonitorStop | null,
  now: Inferred<typeof timestampSchema>,
  timings: MonitorTimings,
) => Inferred<typeof monitorStandingSchema>;

/** Every time it turns on. From a function that says what's shipped, and shorter ones for a test: never a default in a parameter. */
export const monitorTimingsSchema = z.strictObject({
  /** Between two looks at the store. */
  lookEveryMs: durationMsSchema,
  /** Between two looks for a stop: small, since it's one file. */
  stopEveryMs: durationMsSchema,
  /** How long looks may be refused in a row before it gives up and says the refusal. */
  giveUpAfterMs: durationMsSchema,
  /** How long without a look before one that says it's waiting is lost. */
  lostAfterMs: durationMsSchema,
});
export type MonitorTimings = Inferred<typeof monitorTimingsSchema>;

/** The workspace config's `monitor` section: every knob a monitor has. `--wakes` typed wins, for that one. */
export const monitorSectionSchema = z.strictObject({
  wakes: wakesSchema,
  ...monitorTimingsSchema.shape,
});
export type MonitorSection = Inferred<typeof monitorSectionSchema>;
/** What's shipped, where the workspace says nothing: 1 wake. */
export type ShippedMonitorSection = () => MonitorSection;

/** One thing a look can find, by the row it's of, so none is said twice. */
export const monitorFoundSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("asks"),
    key: defaultBranded("FoundKey", z.string().min(1)).schema(),
  }),
  z.strictObject({
    is: z.literal("for-the-record"),
    key: defaultBranded("FoundKey", z.string().min(1)).schema(),
  }),
  /** By somebody else: what the clanker did itself is never found. */
  z.strictObject({
    is: z.literal("slice-changed"),
    key: defaultBranded("FoundKey", z.string().min(1)).schema(),
  }),
  z.strictObject({
    is: z.literal("receipt"),
    key: defaultBranded("FoundKey", z.string().min(1)).schema(),
  }),
]);
export type MonitorFound = Inferred<typeof monitorFoundSchema>;

/** What a look comes to: `wake` has what woke it; both have what's to be logged, only what hasn't been. */
export type Looked =
  | {
      readonly is: "wake";
      readonly by: readonly MonitorFound[];
      readonly log: readonly MonitorFound[];
    }
  | { readonly is: "wait"; readonly log: readonly MonitorFound[] };
export type JudgeLook = (
  found: readonly MonitorFound[],
  logged: ReadonlySet<MonitorFound["key"]>,
) => Looked;

export const monitorRefusalSchema = z.enum([
  /** One is open for this agent already: said with its id, and how to stop it. */
  "MONITOR_OPEN",
  /** `resume` of one stopped, or lost. The clanker isn't to start another. */
  "MONITOR_STOPPED",
  /** `resume` of one whose time or wakes are over. */
  "MONITOR_ENDED",
  "MONITOR_NOT_FOUND",
]);
