import { z } from "zod";
import { branded } from "./brand.ts";
import type { Branded, BrandedSchema } from "./brand.ts";
import { BrandRegistry } from "./brandRegistry.ts";
import { isNfcText, NFC_TEXT } from "./nfcText.ts";

/**
 * The two ways a schema carries a plain string or number on purpose (docs/design-notes/
 * closed-set-checks.md): prose, as `freeText`, and a plain quantity, as `counted`; and the words a
 * view writes for a person, `ShownWords`, which no wire schema carries. Every other
 * string or number is typed: a brand, an enum or a literal. Each says why at the call, so the
 * reason lives in the schema and changes with it, and the closed-set walk reads it there.
 */

/** Prose: words people wrote or read, never a set to match on; in Normalization Form C. */
type FreeText = Branded<string, "FreeText">;

/**
 * Prose with something in it: free text, so it goes wherever free text does, but not the other way
 * round. A FreeText isn't one until a parse has found it isn't blank: more than whitespace.
 */
type NonEmptyFreeText = Branded<FreeText, "NonEmptyFreeText">;

/**
 * Words a view writes for a person to read: a status line, a label, a refusal said in words. Made
 * by the view, from its own text and the values it names, read by nobody but a person, never parsed
 * back, signed or stored; so a handle, an id or untrusted text can't stand where they go, and they
 * can't stand where those do (roadmap slice-213; the user, 2026-11-21: "Brand them as ShownWords").
 */
type ShownWords = Branded<string, "ShownWords">;

/**
 * The declared leaves' brands, in a registry of their own, not the app's: any string could be free
 * text, so in the app's it would be a brand every id could be (brandChecks.ts).
 */
const DECLARED_LEAVES = new BrandRegistry();

/**
 * @public Named for the spec's schema, which finds it by its export (tooling/bfgc/src/schemaNames.ts).
 */
const freeTextSchema = branded(
  "FreeText",
  z.string().refine(isNfcText, NFC_TEXT),
  DECLARED_LEAVES,
).schema();

/**
 * Non-empty free text's schema: free text's, refusing `""` and text that's only whitespace.
 */
const nonEmptyFreeTextSchema = branded(
  "NonEmptyFreeText",
  freeTextSchema.refine((text) => text.trim() !== "", "must not be blank"),
  DECLARED_LEAVES,
).schema();

/**
 * A brand on any string whose reader checks it, not the brand: kept out of the app's registry, so
 * no lookup reports it for every string there is (clanker-2c's review of slice-213).
 */
const uncheckedBrand = <B extends string>(brand: B): BrandedSchema<z.ZodString, B> =>
  branded(brand, z.string(), DECLARED_LEAVES).schema();

/** Shown words' schema: any text, the brand saying who wrote it and for whom. */
const shownWordsSchema = uncheckedBrand("ShownWords");

/** `text`, words a view wrote for a person to read. */
const shownWords = (text: string): ShownWords => shownWordsSchema.parse(text);

const freeText = (what: string): typeof freeTextSchema => freeTextSchema.meta({ freeText: what });

const nonEmptyFreeText = (what: string): typeof nonEmptyFreeTextSchema =>
  nonEmptyFreeTextSchema.meta({ freeText: what });

/** `schema`, a plain quantity (a count, a score, a place on a board), saying what it counts. */
const counted = (what: string, schema: z.ZodNumber): z.ZodNumber => schema.meta({ counted: what });

export type { FreeText, NonEmptyFreeText, ShownWords };
export {
  freeTextSchema,
  freeText,
  nonEmptyFreeText,
  counted,
  shownWords,
  shownWordsSchema,
  uncheckedBrand,
};
