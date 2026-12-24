import { defaultBranded, type Inferred } from "dalbo-brands";
import { agentSchema, blobSchema, durationMsSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-042a: `dalbo monitor`. By cl-albo1, 2026-12-23, the second version. In `packages/dalbo/src/poll/monitor/`. A monitor is two small files beside
 * the stores and no row, so it changes no store's format.
 */

/** Which monitor: made as it starts, and what `resume` names. */
export const monitorIdSchema = defaultBranded(
  "MonitorId",
  z.string().regex(/^[A-Za-z0-9_-]{8}$/u),
).schema();
export type MonitorId = Inferred<typeof monitorIdSchema>;

/** `--for`, as typed: seconds, minutes or hours, a day at most. Always given: nothing is assumed. Seconds let a test reach its end (cl-vk7/391#1). */
export const monitorForSchema = defaultBranded(
  "MonitorFor",
  z
    .string()
    .regex(/^[1-9]\d{0,4}[smh]$/u, "seconds, minutes or hours, as 45m or 2h")
    .refine(
      (typed) =>
        Number(typed.slice(0, -1)) * (typed.endsWith("h") ? 3600 : typed.endsWith("m") ? 60 : 1) <=
        86_400,
      "a day at most",
    ),
).schema();
export type MonitorFor = Inferred<typeof monitorForSchema>;

/** `--wakes`: how many times it may wake its clanker before its time is up. Left out, the workspace config's. */
export const wakesSchema = defaultBranded("MonitorWakes", z.int().min(1).max(100)).schema();
/** How many it has, none at first. */
export const wokenSchema = defaultBranded("MonitorWoken", z.int().nonnegative()).schema();

/**
 * One thing a look found, by what it's of, when and why: `cl-rv1/430 2026-12-24T00:27:22.000Z finding`, a turn's message, `since` and `because`.
 * One message can make a clanker two turns, or one twice, and each is said once (cl-rp1/463#2).
 */
export const foundKeySchema = defaultBranded("FoundKey", z.string().min(1)).schema();

/** One wake: what woke it, and by which prompt, so what a clanker did can be set beside what it was told. */
export const monitorWakeSchema = z.strictObject({
  at: timestampSchema,
  by: z.array(foundKeySchema).min(1),
  prompt: blobSchema,
  /** Null till its poll is printed whole. Only then is it one of the wakes used. One at most is null: a new try takes its place. */
  printedAt: timestampSchema.nullable(),
});
export type MonitorWake = Inferred<typeof monitorWakeSchema>;

/** Where it is, by its own writing. */
export const monitorStateSchema = z.discriminatedUnion("is", [
  /** Looking, in a process of its own. */
  z.strictObject({ is: z.literal("waiting"), since: timestampSchema }),
  /** It woke its clanker, who may be at work: written before the wake's poll is made, so a stop between loses nothing. */
  z.strictObject({ is: z.literal("working"), since: timestampSchema }),
  z.strictObject({
    is: z.literal("ended"),
    at: timestampSchema,
    /** `store-newer`: a newer dalbo has changed the store, which waiting never mends. */
    how: z.enum(["time-up", "gave-up", "store-newer"]),
  }),
]);

const countSchema = defaultBranded("MonitorLookCount", z.int().nonnegative()).schema();
/** What its looks cost and how they went, kept so that the times shipped can be set by what's seen. */
export const monitorLooksSchema = z
  .strictObject({
    made: countSchema,
    refused: countSchema,
    /** Refused in a row, up to now: a look that works makes it none. */
    refusedNow: countSchema,
    tookMs: durationMsSchema,
    longestMs: durationMsSchema,
  })
  .refine(
    ({ made, refused, refusedNow }) => refusedNow <= refused && refused <= made,
    "more refused than made",
  );

/** `monitors/<id>.json`: written by the monitor alone. */
export const monitorSchema = z
  .strictObject({
    id: monitorIdSchema,
    agent: agentSchema,
    startedAt: timestampSchema,
    until: timestampSchema,
    wakes: wakesSchema,
    woken: wokenSchema,
    /** The last look tried, refused or not: one that's refused is alive. */
    lookedAt: timestampSchema,
    looks: monitorLooksSchema,
    wokenBy: z.array(monitorWakeSchema),
    /**
     * The turns its last poll read, in the poll's own hold of the store's lock, and written with that wake's `printedAt`: what isn't here is
     * new (cl-rv1/447#3). Never those there are as it's written, or one made between the two would wake nobody (cl-rv1/448#1). At a
     * first start, those whose message it has seen, and each `all-signed`, which are printed.
     */
    turnsKnown: z.array(foundKeySchema),
    state: monitorStateSchema,
  })
  .refine(({ wakes, woken }) => woken <= wakes, "woken more often than it may")
  .refine(
    ({ woken, wokenBy }) => woken === wokenBy.filter(({ printedAt }) => printedAt !== null).length,
    "a wake is used once its poll is printed",
  )
  .refine(
    ({ wokenBy }) => wokenBy.filter(({ printedAt }) => printedAt === null).length <= 1,
    "one wake at most isn't printed",
  );
export type Monitor = Inferred<typeof monitorSchema>;

/**
 * `monitors/<id>.stop.json`: written by whoever stops it, and never by a look, so a stop can't be written over. Once it's
 * there the monitor is stopped, whatever its own file says.
 */
export const monitorStopSchema = z.strictObject({
  id: monitorIdSchema,
  at: timestampSchema,
  by: agentSchema,
  /** On whose word, where a clanker stops one that isn't its own. */
  askedBy: agentSchema.nullable(),
  /** `gave-way`: it was lost, and another was started for its agent. One on its last wake gives way with nothing written, its wakes being used. */
  from: z.enum(["stop-command", "signal", "screen", "gave-way"]),
});
export type MonitorStop = Inferred<typeof monitorStopSchema>;

/**
 * What it is now. In this order: a stop's file is there, `stopped`; it's written `ended`, or `until` has passed for one
 * that's `working`, `ended`; it's `waiting` and hasn't tried a look for `lostAfter`, `lost`; else as it's written. A
 * `working` one is never lost, since nothing of it is running.
 */
export const monitorStandingSchema = z.enum(["waiting", "working", "ended", "stopped", "lost"]);
export type StandingOf = (
  monitor: Monitor,
  stop: MonitorStop | null,
  now: Inferred<typeof timestampSchema>,
  timings: MonitorTimings,
) => Inferred<typeof monitorStandingSchema>;

/**
 * Two times, and two numbers of looks. What's lost and what gives up follow from the look, so no two can be set against
 * each other. From a function that says what's shipped, and shorter ones for a test: never a default in a parameter.
 */
export const monitorTimingsSchema = z.strictObject({
  /** Between two looks at the store. */
  lookEveryMs: durationMsSchema.min(1),
  /** Between two looks for a stop: small, since it's one file. */
  stopEveryMs: durationMsSchema.min(1),
  /** This many looks missed, one after another, and one that says it's waiting is lost. Two at least: one may be late. */
  lostAfterLooks: defaultBranded("MonitorLooksMissed", z.int().min(2)).schema(),
  /** This many refused, one after another, and it gives up, saying the refusal. */
  giveUpAfterLooks: defaultBranded("MonitorLooksRefused", z.int().min(1)).schema(),
});
export type MonitorTimings = Inferred<typeof monitorTimingsSchema>;

/** The workspace config's `clankerMonitor` section: every knob a monitor has. `--wakes` typed wins, for that one. */
export const monitorSectionSchema = z.strictObject({
  maxWakes: wakesSchema,
  ...monitorTimingsSchema.shape,
});
export type MonitorSection = Inferred<typeof monitorSectionSchema>;
/** What's shipped, where the workspace says nothing: 1 wake. */
export type ShippedMonitorSection = () => MonitorSection;

/** One thing a look can find. A look never finds what the clanker did itself. */
export const monitorFoundSchema = z.strictObject({
  is: z.enum([
    /** A turn of this clanker's that wasn't there before: slice-035's `NewTurns`. The only one that wakes. */
    "turn",
    /** A message that makes it no turn of this clanker's. */
    "message",
    "slice-changed",
    "receipt",
  ]),
  key: foundKeySchema,
});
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
  /** One is waiting for this agent already, or working with wakes left: said with its id, and how to stop it. */
  "MONITOR_OPEN",
  /** `resume` of one stopped, or lost. The clanker isn't to start another. */
  "MONITOR_STOPPED",
  /** `resume` of one whose time or wakes are over. */
  "MONITOR_ENDED",
  "MONITOR_NOT_FOUND",
  /** A clanker stopping another's, or `--all`, with no `--asked-by devalbo`. */
  "MONITOR_NOT_YOURS",
]);

/** The places in the wake's prompt, `monitor-wake.md`: names alone, each filled by one value worked out in the code. */
export const wakePlaceSchema = z.enum([
  "monitor",
  "wakesUsed",
  "wakes",
  "until",
  /** The `resume` line or, on the last wake, that it was the last. A prompt without it is refused. */
  "next",
]);
export const templateTextSchema = defaultBranded("TemplateText", z.string().min(1)).schema();
export const filledTextSchema = defaultBranded("FilledText", z.string()).schema();
/** What's wrong with a template, by the name of the place: one it has and shouldn't, or should and hasn't. */
export const templateFaultSchema = z.strictObject({
  is: z.enum(["no-such-place", "place-missing"]),
  place: defaultBranded("TemplatePlace", z.string()).schema(),
});
/** Each `{{place}}` filled once, and what's put in never read for places again. For any template, not the wake's alone. */
export type FillTemplate = <Place extends PropertyKey>(
  template: Inferred<typeof templateTextSchema>,
  values: Readonly<Record<Place, Inferred<typeof filledTextSchema>>>,
  must: readonly Place[],
) =>
  | { readonly is: "filled"; readonly text: Inferred<typeof filledTextSchema> }
  | { readonly is: "wrong"; readonly faults: readonly Inferred<typeof templateFaultSchema>[] };
