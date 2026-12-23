import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-043: every setting of a workspace, declared once and shown. By cl-albo1, 2026-12-23. In
 * `packages/dalbo/src/workspace/`, beside `workspaceConfig.ts`, whose feature flags become the first section.
 */

/** A setting's name: its section, then itself, as `monitor.wakes`. */
export const knobNameSchema = defaultBranded(
  "KnobName",
  z.string().regex(/^[a-z][a-zA-Z]*\.[a-z][a-zA-Z]*$/u),
).schema();
export type KnobName = Inferred<typeof knobNameSchema>;
export const sectionNameSchema = defaultBranded(
  "ConfigSectionName",
  z.string().regex(/^[a-z][a-zA-Z]*$/u),
).schema();

/** What it does, and what it may be: a line each, for a person, and never decided by. */
const line = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\r\n]*$/u, "one line");
export const knobDoesFreeTextSchema = defaultBranded("KnobDoesFreeText", line).schema();
export const knobMayBeFreeTextSchema = defaultBranded("KnobMayBeFreeText", line).schema();

/** A section's file, under the JSON store's root. */
export const configFileNameSchema = defaultBranded(
  "ConfigFileName",
  z.string().regex(/^config\/[a-z-]+\.json$/u),
).schema();

export const knobAboutSchema = z.strictObject({
  does: knobDoesFreeTextSchema,
  mayBe: knobMayBeFreeTextSchema,
});

/**
 * A section, declared once: what it holds, what's shipped, and each setting in it said. `about` has every key of the
 * section's, so a setting nobody described doesn't compile, and `dalbo config` can't miss one.
 */
export interface ConfigSection<Shape extends z.ZodRawShape> {
  readonly name: Inferred<typeof sectionNameSchema>;
  readonly file: Inferred<typeof configFileNameSchema>;
  readonly schema: z.ZodObject<Shape, z.core.$strict>;
  readonly shipped: () => z.output<z.ZodObject<Shape, z.core.$strict>>;
  readonly about: Readonly<Record<keyof Shape, Inferred<typeof knobAboutSchema>>>;
}

/** A value as it's printed: its JSON. */
export const knobShownSchema = defaultBranded("KnobShown", z.string().min(1)).schema();
export const configWhyFreeTextSchema = defaultBranded(
  "ConfigWhyFreeText",
  z.string().min(1),
).schema();

/** A setting as it stands: a line of `dalbo config`. */
export const knobStandingSchema = z.strictObject({
  name: knobNameSchema,
  about: knobAboutSchema,
  shipped: knobShownSchema,
  now: z.discriminatedUnion("from", [
    z.strictObject({ from: z.literal("shipped") }),
    /** In the file, though it may be the same as what's shipped. */
    z.strictObject({ from: z.literal("file"), shown: knobShownSchema }),
    /** In the file, and not what it may be: whatever reads the section is refused till it's right. */
    z.strictObject({
      from: z.literal("wrong"),
      shown: knobShownSchema,
      why: configWhyFreeTextSchema,
    }),
  ]),
});
export type KnobStanding = Inferred<typeof knobStandingSchema>;

/** What's wrong with a section's file as a whole. */
export const configProblemSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("not-json"),
    file: configFileNameSchema,
    why: configWhyFreeTextSchema,
  }),
  /** A name in the file that no section declares: a slip in typing, or a setting that's gone. */
  z.strictObject({
    is: z.literal("no-such-setting"),
    file: configFileNameSchema,
    found: configWhyFreeTextSchema,
  }),
]);

/** All of it, so one wrong file hides nothing of the others. */
export const configShownSchema = z.strictObject({
  knobs: z.array(knobStandingSchema),
  problems: z.array(configProblemSchema),
});
export type ConfigShown = Inferred<typeof configShownSchema>;

export const configRefusalSchema = z.enum([
  /** A command that reads a section whose file is wrong: the file, the setting and why. */
  "CONFIG_INVALID",
  /** `dalbo config <name>` of one there isn't, with the nearest there is. */
  "SETTING_NOT_FOUND",
]);

/** `ctx.workspaceConfig.read(section)`: the file's settings over what's shipped; a wrong file throws, to be `CONFIG_INVALID`. */
export type ReadSection = <Shape extends z.ZodRawShape>(
  section: ConfigSection<Shape>,
) => Promise<z.output<z.ZodObject<Shape, z.core.$strict>>>;
