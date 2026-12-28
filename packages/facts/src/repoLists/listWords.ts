import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";

/** A word of a list a repo keeps (a state, a stage, a label, a measure): lowercase, digits, dashes. */
const WORD = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const isWord = (name: ShownWords) =>
  shownWords(`${name} is lowercase letters, digits and single dashes`);

/** A slice's state as its row holds it: a word of the repo's own list. `sliceSchema.ts` has the closed set the moves are made of. */
export const sliceStateWordSchema = defaultBranded(
  "SliceState",
  z
    .string()
    .max(250)
    .regex(WORD, isWord(shownWords("SliceState"))),
).schema();
export type SliceStateWord = Inferred<typeof sliceStateWordSchema>;
export const stageNameSchema = defaultBranded(
  "StageName",
  z
    .string()
    .max(250)
    .regex(WORD, isWord(shownWords("StageName"))),
).schema();
export type StageName = Inferred<typeof stageNameSchema>;
/** A stage every run may reach, whatever the repo's list: `line-<n>`, a command block's nth line. */
export const LINE_STAGE = /^line-[1-9]\d*$/u;
export const labelSchema = defaultBranded(
  "Label",
  z
    .string()
    .max(250)
    .regex(WORD, isWord(shownWords("Label"))),
).schema();
export type Label = Inferred<typeof labelSchema>;
export const measureNameSchema = defaultBranded(
  "MeasureName",
  z
    .string()
    .max(250)
    .regex(WORD, isWord(shownWords("MeasureName"))),
).schema();
export type MeasureName = Inferred<typeof measureNameSchema>;
/**
 * A measure dalbo takes of its own runs, whatever the repo's list (slice-033a): one refused would
 * refuse its author's next write with it, and each one after.
 */
export const OWN_MEASURE = /^(?:folder|sqlite|pages)-lock-(?:waited|longest-hold|refused)$/u;
export const workflowNameSchema = defaultBranded(
  "WorkflowName",
  z
    .string()
    .max(250)
    .regex(WORD, isWord(shownWords("WorkflowName"))),
).schema();
