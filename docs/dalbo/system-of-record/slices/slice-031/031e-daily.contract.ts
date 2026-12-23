import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031e's contract, as code: a stress case's tries, what a day keeps of them, and the kinds a daily runs. Its
 * meanings are in 031e-daily.contract.md. `StoreSet` and `TestRun` are slice-031d's; `TestTag`'s ID form slice-031f's.
 */

/** A case's ID, for good: `STRESS-01`, or `STRESS-01b`, one more way of the same. */
export const stressIdSchema = defaultBranded(
  "StressId",
  z.string().regex(/^STRESS-\d{2}[a-z]?$/u),
).schema();
export type StressId = Inferred<typeof stressIdSchema>;

export const triesSchema = defaultBranded("Tries", z.int().positive()).schema();
export type Tries = Inferred<typeof triesSchema>;
export const failedTriesSchema = defaultBranded("FailedTries", z.int().nonnegative()).schema();
export type FailedTries = Inferred<typeof failedTriesSchema>;
export const seedSchema = defaultBranded("Seed", z.int().nonnegative()).schema();
export type Seed = Inferred<typeof seedSchema>;
export const tookMsSchema = defaultBranded("TookMs", z.number().nonnegative()).schema();
export const loadSchema = defaultBranded("MachineLoad", z.number().nonnegative()).schema();
/** slice-031d's `StoreSet`, written here so this compiles by itself: imported from there once it's built. */
export const storeSetNameSchema = z.enum(["sqlite", "evolu", "jsonl-fs", "all-together"]);

/** A step a writer may be killed before: `n` from 1, in the order it takes them; `does` for a reader alone. */
export const writerStepSchema = z.strictObject({
  n: defaultBranded("StepNumber", z.int().positive()).schema(),
  does: defaultBranded("StepWords", z.string().min(1)).schema(),
});
export type WriterStep = Inferred<typeof writerStepSchema>;

/** Step `(seed - 1) mod steps + 1`: seeds in turn reach each step once. No steps is a fault of the test, and throws. */
export type StepFor = (steps: readonly WriterStep[], seed: Seed) => WriterStep;

/** What a killed writer left, and how the next command went. */
export const afterKillSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("worked") }),
  z.strictObject({ is: z.literal("worked-by-its-advice"), code: z.literal("STORE_PARITY") }),
  z.strictObject({
    is: z.literal("broken"),
    printed: defaultBranded("Printed", z.string()).schema(),
  }),
]);
export type AfterKill = Inferred<typeof afterKillSchema>;

/**
 * How hard the cases press: how many real dalbos are at one store together, in `stress.json`, or `DALBO_STRESS_AT_ONCE` for
 * one run (devalbo, 2026-12-23). Two at least, since one alone is no load.
 */
export const dalbosAtOnceSchema = defaultBranded("DalbosAtOnce", z.int().min(2)).schema();
export type DalbosAtOnce = Inferred<typeof dalbosAtOnceSchema>;

/** One case, on one store set, one day: a line of `stress-rows.jsonl`. Lines from before 2026-12-23 have no `dalbosAtOnce`. */
export const stressRowSchema = z.strictObject({
  atTime: defaultBranded("StressRunAt", z.iso.datetime()).schema(),
  atCommit: defaultBranded("StressCommit", z.string().regex(/^[0-9a-f]{40}$/u)).schema(),
  case: stressIdSchema,
  storeSet: storeSetNameSchema,
  dalbosAtOnce: dalbosAtOnceSchema,
  tries: triesSchema,
  failed: failedTriesSchema,
  seed: seedSchema,
  firstFailedSeed: seedSchema.nullable(),
  tookMs: tookMsSchema,
  loadBefore: loadSchema,
  loadAfter: loadSchema,
  longestWaitMs: tookMsSchema.nullable(),
  longestHoldMs: tookMsSchema.nullable(),
});
export type StressRow = Inferred<typeof stressRowSchema>;

/** The rarest fault `tries` with no failure rules out, 19 times in 20: 1 in this many. 60 tries, 1 in 20. */
export const oneInSchema = defaultBranded("OneIn", z.int().positive()).schema();
export type RulesOut = (tries: Tries) => Inferred<typeof oneInSchema>;

/** A kind of test a package has, by its config's name: `vitest.config.ts` is `unit`, `vitest.<kind>.config.ts` the rest. */
export const kindNameSchema = defaultBranded("KindName", z.string().regex(/^[a-z-]+$/u)).schema();
export type KindName = Inferred<typeof kindNameSchema>;
export const configFileSchema = defaultBranded("ConfigFile", z.string().min(1)).schema();
export type KindOfConfig = (file: Inferred<typeof configFileSchema>) => KindName;

/** The daily's one list; a config whose kind isn't in it fails a test. */
export const DAILY_KINDS = [
  "unit",
  "seams",
  "integration",
  "property",
  "scenarios",
  "stress",
] as const satisfies readonly string[];
