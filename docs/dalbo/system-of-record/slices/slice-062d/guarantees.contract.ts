import { defaultBranded, type Inferred, shownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-062d: a guarantee, a behaviour that something promises to whoever uses it, so that they needn't check it themselves. By cl-albo1, 2026-12-28. In
 * `packages/vitest-preset/src/tags/`, beside the tags, since a test says which it tries by one. Each owner's list is its own: the stores' is the first,
 * `packages/store-interface/shared-test/storeGuarantees.ts`.
 *
 * In `tags.contract.ts`: `guarantee` and `also-in` join `tagGroupSchema`, and **both join `SEVERAL`**; `taggedSchema` gains `title`, null where there's none, and
 * `GherkinNode` its `name`.
 */

/** Whose it is, and which: `store/kept-whole`. The value of `@guarantee:`. */
export const guaranteeNameSchema = defaultBranded(
  "GuaranteeName",
  z
    .string()
    .regex(
      /^[a-z]+(?:-[a-z]+)*\/[a-z]+(?:-[a-z]+)*$/u,
      shownWords("whose it is and which, as store/kept-whole"),
    ),
).schema();
export type GuaranteeName = Inferred<typeof guaranteeNameSchema>;

/** Where a guarantee comes from, so it's known when to look again: a principle that's changed, or a tool that's upgraded. */
export const comesFromSchema = z.discriminatedUnion("is", [
  /** One of the guide's software principles, by its name there and not its number, which may move. */
  z.strictObject({ is: z.literal("principle"), named: shownWordsSchema }),
  z.strictObject({ is: z.literal("devalbo"), said: shownWordsSchema, on: z.iso.date() }),
  /** What a tool promises: its own words, copied from where they are. */
  z.strictObject({
    is: z.literal("tool"),
    tool: shownWordsSchema,
    version: shownWordsSchema,
    says: shownWordsSchema,
    where: shownWordsSchema,
  }),
  /** Nothing written says it: we've only seen it so. Looked for first, and said where. */
  z.strictObject({ is: z.literal("only-tried"), looked: shownWordsSchema }),
]);
export type ComesFrom = Inferred<typeof comesFromSchema>;

/** Who leans on it: every command that reads, every one that writes, or one by its name, as `facts-migrate`. */
export const neededBySchema = defaultBranded(
  "NeededBy",
  z
    .string()
    .regex(
      /^[a-z]+(?:-[a-z]+)*$/u,
      shownWords("every-read, every-write, or a command, as facts-migrate"),
    ),
).schema();

export const guaranteeSchema = z.strictObject({
  /** The whole of it, for somebody who has never seen the short name. **Its scenario's title is `<store>: ` and these very words,** so a failure says them. */
  inFull: shownWordsSchema.refine((words) => words !== "", "the words in full"),
  /** What someone could take it to say, and it doesn't. Null where there's nothing. */
  leftOut: shownWordsSchema.nullable(),
  from: z.array(comesFromSchema).min(1),
  neededBy: z.array(neededBySchema).min(1),
});
export type Guarantee = Inferred<typeof guaranteeSchema>;
/** One owner's. */
export type Guarantees = ReadonlyMap<GuaranteeName, Guarantee>;

/** What `test-tags` says more of, each at a file and a line. */
export const guaranteeFaultSchema = z.enum([
  /** A tag naming one that's in no list. */
  "GUARANTEE_NOT_KNOWN",
  /** A scenario that tries one, and whose title, after `<store>: `, isn't its words. */
  "GUARANTEE_NOT_IN_FULL",
  /** A scenario with two, its Rule's and its Feature's counted: its title can be only one's words. A TypeScript test may have several. */
  "GUARANTEE_NOT_ALONE",
  /** An `also-in:` naming a test there isn't. */
  "ALSO_IN_NOT_KNOWN",
]);
/** Those in a list that no scenario tries. Said by name alone, with no file or line, as `notOnceQuick`'s commands are; and it fails as they do. */
export type GuaranteesNotTried = (
  lists: readonly Guarantees[],
  tried: ReadonlySet<GuaranteeName>,
) => readonly GuaranteeName[];
