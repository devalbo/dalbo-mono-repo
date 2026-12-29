import { counted, nonEmptyFreeText } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { JsonHeld } from "#src/reading/ports.ts";

/**
 * The style guide's size limits, typed once (slice-017, Design 1), from bfg-mono-repo's
 * packages/config/limits at 7ce6e0d, cut to the three the style guide names: a file's lines, a
 * function's lines and a folder's entries. The root's oxlint.config.ts and the folder-sizes check
 * read them, each judging a package by its own values: the shared ones, with the package's overrides
 * on top, from its package.json's `"limits"` (devalbo, 2026-12-15: "explicit, but can be overridden
 * by repo configuration", then "Package level only (Recommended)"). A looser one is approved in
 * limits.approved.json, held by the limits-approved check; a stricter one is free.
 */

/** Each limit, by name. */
export const limitNameSchema = z.enum(["fileLines", "functionLines", "folderEntries"]);
export type LimitName = Inferred<typeof limitNameSchema>;
export const LIMIT_NAMES = limitNameSchema.options;

/** A limit's value: the most a file, a function or a folder may have. */
export const mostSchema = counted(
  "the most a file, a function or a folder may have",
  z.number().int().positive(),
);
export type Most = Inferred<typeof mostSchema>;

/** Every limit's value, each one named. */
const limitsSchema = z.record(limitNameSchema, mostSchema).readonly();
export type Limits = Inferred<typeof limitsSchema>;

/** The style guide's limits (its section 2). */
export const LIMITS: Limits = {
  fileLines: 300,
  functionLines: 50,
  folderEntries: 12,
};

/** A package's own value for a limit, and why. */
const overrideSchema = z.strictObject({
  most: mostSchema,
  why: nonEmptyFreeText("why a package's limit differs from the style guide's"),
});

/** A package.json's `"limits"`: its overrides, each by the limit's name. */
export const overridesSchema = z.partialRecord(limitNameSchema, overrideSchema);
export type Overrides = Inferred<typeof overridesSchema>;

/** A package.json as its file has it: each name with whatever JSON it's given. */
export const packageJsonSchema = z
  .json()
  .refine((held) => z.looseObject({}).safeParse(held).success, "it's an object, of names");

/** As much of one as its limits are read from. */
const withLimitsSchema = z.looseObject({ limits: overridesSchema.optional() });

/** A package's overrides, read from its package.json, `json`: none where it has no `"limits"`. */
export const overridesOf = (json: JsonHeld): Overrides => withLimitsSchema.parse(json).limits ?? {};

/** The limits a package with `overrides` is judged by: the shared ones, its own on top. */
export const limitsWith = (overrides: Overrides): Limits =>
  limitsSchema.parse(
    Object.fromEntries(LIMIT_NAMES.map((name) => [name, overrides[name]?.most ?? LIMITS[name]])),
  );
