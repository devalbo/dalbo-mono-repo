import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { FACT_TYPES } from "dalbo-facts";
import { DocString } from "quickpickle";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";

/** What a step takes from a feature, read once, into what it is (slice-052a): each word by its own schema, before the step does anything. */

/** Words as a feature has them: what's printed, what a file holds, a note, a prompt, or one that's wrong on purpose. */
export const saidSchema = defaultBranded("SaidInStep", z.string()).schema();
export type Said = Inferred<typeof saidSchema>;
/** What a feature says is printed, or a line that was, to be matched by `asShown`. */
export const asPrinted = (said: Said): ShownWords => shownWords(said);

/** The text under a step, whole. */
export const textSchema = z
  .instanceof(DocString)
  .transform((text) => text.toString())
  .pipe(saidSchema);

/** A command given as the text under a step. */
export const commandTextSchema = textSchema.transform((text) => text.trim()).pipe(commandSchema);

const wholeSchema = counted("how many a feature says", z.int().nonnegative());

/** How many a feature says, `12` or `8,001`. A pattern's `(\d+)` alone is a number already, by quickpickle's own reading; any other is its digits. */
export const manySchema = z.union([
  wholeSchema,
  z
    .string()
    .regex(/^[\d,]+$/u)
    .transform((digits) => Number(digits.replaceAll(",", "")))
    .pipe(wholeSchema),
]);
export type Many = Inferred<typeof manySchema>;

/** A message as a step names it, `cl-vk7/181`: its writer and its number. */
export const saidMessageSchema = defaultBranded(
  "SaidMessage",
  z.string().regex(/^[a-z][\w-]*\/\d+$/u, "a message is its writer, a slash and its number"),
).schema();
export type SaidMessage = Inferred<typeof saidMessageSchema>;

/** A type of fact, by its name. */
export const factTypeSchema = z.enum(FACT_TYPES);

/** One of the words named, and no other. */
export const oneOf = z.enum;

/** Whether a thing is so, or there. */
export const isSchema = z.enum(["is", "isn't"]);

/** Any words a step may take, as quickpickle gives them: null where a group matched nothing. */
type Taken = z.input<z.ZodTuple>;

/** A step's words in order, each by its own schema. */
export const wordsOf = z.tuple;

/** A step whose words are read by `words`, and given to `step` as what they are. */
export const reading =
  <Words extends Taken, Typed extends Taken, Done>(
    words: z.ZodType<Words, Typed>,
    step: (world: Scenario, ...said: Words) => Done,
  ) =>
  (world: Scenario, ...typed: Typed): Done =>
    step(world, ...words.parse(typed));
