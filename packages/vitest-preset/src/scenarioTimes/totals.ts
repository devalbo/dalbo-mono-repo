import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  commandNamedSchema,
  commandTotalSchema,
  type LandingTimes,
  partMsSchema,
  stepTotalSchema,
  stepWordsSchema,
} from "./scenarioTimes.contract.ts";

/** Each command that a run's scenarios started and each step they took, over them all, by name so that two runs' are in one order (slice-031i, Design 6). */

/** One command run, from its start till it was gone. */
export const commandRunSchema = z.strictObject({
  command: commandNamedSchema,
  ms: partMsSchema,
  /** Whether it began before the scenario's first `When`. */
  isInSettingUp: z.boolean(),
});
export type CommandRun = Inferred<typeof commandRunSchema>;
export const stepTakenSchema = z.strictObject({ step: stepWordsSchema, ms: partMsSchema });
export type StepTaken = Inferred<typeof stepTakenSchema>;

interface Timed {
  readonly ms: CommandRun["ms"];
}
const together = (each: readonly Timed[]) => ({
  times: each.length,
  ms: each.reduce((sum, { ms }) => sum + ms, 0),
});

export const commandTotals = (runs: readonly CommandRun[]): LandingTimes["commands"] =>
  [...Map.groupBy(runs, ({ command }) => command)]
    .toSorted(([one], [other]) => one.localeCompare(other, "en"))
    .map(([command, each]) =>
      commandTotalSchema.parse({
        command,
        ...together(each),
        inSettingUp: together(each.filter(({ isInSettingUp }) => isInSettingUp)),
      }),
    );

export const stepTotals = (taken: readonly StepTaken[]): LandingTimes["steps"] =>
  [...Map.groupBy(taken, ({ step }) => step)]
    .toSorted(([one], [other]) => one.localeCompare(other, "en"))
    .map(([step, each]) => stepTotalSchema.parse({ step, ...together(each) }));

/**
 * A step's words with the values it was given left out, so that one step given others is the same one. A value may have quotes of its own,
 * `"--title "A part""`: it ends at a quote with no other and no word straight after it.
 */
export const stepWords = (written: z.input<typeof stepWordsSchema>): StepTaken["step"] =>
  stepWordsSchema.parse(written.replaceAll(/".*?"(?!["\w])/gu, '"…"').replaceAll(/\d+/gu, "N"));
