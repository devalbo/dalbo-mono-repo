import { defaultBranded, type Inferred } from "dalbo-brands";
import { type STORE_FILES, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-043: every setting of a workspace, declared once and shown. By cl-albo1, 2026-12-23. In
 * `packages/dalbo/src/workspace/`, in place of `workspaceConfig.ts`, whose feature flags become the first section.
 *
 * One file has them all, `config.json`, and dalbo keeps a copy of the last right one (devalbo, 2026-12-23: "we should do
 * a single file and keep a backup... i'd rather consolidate for logic and config management").
 */

/** A setting's name: its section, then itself, as `clankerMonitor.maxWakes`. */
export const settingNameSchema = defaultBranded(
  "SettingName",
  z.string().regex(/^[a-z]+(?:[A-Z][a-z]+)+\.[a-z][a-zA-Z]*$/u),
).schema();
export type SettingName = Inferred<typeof settingNameSchema>;
/** Two words or more, so that it says what it holds: `clankerMonitor`, and never `monitor` (devalbo, 2026-12-23: "i'd like the section names to be more descriptive"). */
export const sectionNameSchema = defaultBranded(
  "ConfigSectionName",
  z.string().regex(/^[a-z]+(?:[A-Z][a-z]+)+$/u, "two words or more, as clankerMonitor"),
).schema();

/** What it does, and what it may be: a line each, for a person, and never decided by. */
const line = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\r\n]*$/u, "one line");
export const settingDoesFreeTextSchema = defaultBranded("SettingDoesFreeText", line).schema();
export const settingMayBeFreeTextSchema = defaultBranded("SettingMayBeFreeText", line).schema();

/** The one file, under the JSON store's root: an object of sections by name, each an object of settings by name. */
export const CONFIG_FILE = "config.json";
/** The copy of the last right one, in the store's own folder, outside the repo: `STORE_FILES`' too. To restore from by hand, and never gone by (devalbo, 2026-12-24). */
export const CONFIG_BACKUP_FILE: (typeof STORE_FILES)["configBackup"] = "dalbo-config.backup.json";

export const settingAboutSchema = z.strictObject({
  does: settingDoesFreeTextSchema,
  mayBe: settingMayBeFreeTextSchema,
});

/** A value as it's printed: its JSON, or what it comes to. */
export const settingShownSchema = defaultBranded("SettingShown", z.string().min(1)).schema();

/**
 * A section, declared once: what it holds, what's shipped, and each setting in it said. `about` has every key of the
 * section's: a section is always typed by its own shape, as the list takes it by `DeclareSection` alone, so one with a
 * line missing doesn't compile (cl-rv1/441#1, cl-vk7/384#1).
 *
 * `schema` has no defaults: what's shipped is `shipped()`'s alone (CONFIG-04). It may hold one setting to another by
 * `refine`, and a failure of that is `not-together`.
 */
export interface ConfigSection<Shape extends z.ZodRawShape> {
  readonly name: Inferred<typeof sectionNameSchema>;
  readonly schema: z.ZodObject<Shape, z.core.$strict>;
  readonly shipped: () => z.output<z.ZodObject<Shape, z.core.$strict>>;
  readonly about: Readonly<Record<keyof Shape, Inferred<typeof settingAboutSchema>>>;
  /** What it comes to now, where its value isn't enough or is too much for a line: of 3 looks missed, "90 s"; of the workflows, their names. */
  readonly comesTo?: Readonly<
    Partial<
      Record<
        keyof Shape,
        (now: z.output<z.ZodObject<Shape, z.core.$strict>>) => Inferred<typeof settingShownSchema>
      >
    >
  >;
}

export const configWhyFreeTextSchema = defaultBranded(
  "ConfigWhyFreeText",
  z.string().min(1),
).schema();

/** A setting as it stands: a line of `dalbo config`. */
export const settingStandingSchema = z.strictObject({
  name: settingNameSchema,
  about: settingAboutSchema,
  shipped: settingShownSchema,
  /** What's in force, and where from. Null: the file is wrong, or gone where there's a copy, so nobody can say (cl-ops1/348#6). */
  now: z.strictObject({ shown: settingShownSchema, from: z.enum(["shipped", "file"]) }).nullable(),
  comesTo: settingShownSchema.nullable(),
});
export type SettingStanding = Inferred<typeof settingStandingSchema>;

/** What's wrong with the file. Each is said beside the others, and hides none. */
export const configProblemSchema = z.discriminatedUnion("is", [
  /** Not there, and there's a backup, so there was one: gone by a slip, or a checkout. Everything as shipped is `{}`. */
  z.strictObject({ is: z.literal("gone") }),
  /** There, and it can't be read: its permissions, or a folder by its name. */
  z.strictObject({ is: z.literal("not-read"), why: configWhyFreeTextSchema }),
  /** Not JSON, or JSON that isn't sections by name, as `[]`. */
  z.strictObject({ is: z.literal("not-json"), why: configWhyFreeTextSchema }),
  /** A section or a setting that isn't declared: a slip in typing, one that's gone, or one newer than this dalbo. */
  z.strictObject({ is: z.literal("not-known"), found: configWhyFreeTextSchema }),
  /** A setting that isn't what it may be. */
  z.strictObject({
    is: z.literal("wrong"),
    setting: settingNameSchema,
    shown: settingShownSchema,
    why: configWhyFreeTextSchema,
  }),
  /** Settings of one section, each right alone and wrong together. */
  z.strictObject({
    is: z.literal("not-together"),
    section: sectionNameSchema,
    why: configWhyFreeTextSchema,
  }),
]);

/** What `dalbo config` prints: every setting, what's in force, and all that's wrong. */
export const configShownSchema = z.strictObject({
  settings: z.array(settingStandingSchema),
  problems: z.array(configProblemSchema),
});
export type ConfigShown = Inferred<typeof configShownSchema>;

export const configRefusalSchema = z.enum([
  /**
   * The file is wrong, or gone where there's a copy: any command that reads a setting, `poll` and `poll --check` among them. It says each fault,
   * and where the copy is and from when, or that there's no copy of a right one. Where all that's wrong is `not-known`, it says this dalbo may be older than the file, and to use
   * `main`'s (cl-ops1/367#3). `FLAGS_INVALID` goes.
   */
  "CONFIG_INVALID",
  /** `dalbo config <name>` of one there isn't, with the nearest there is. A section's name alone lists its settings. */
  "SETTING_NOT_FOUND",
]);

/**
 * `ctx.workspaceConfig.read(section)`: what's in force, each of the file's settings in place of what's shipped, whole, never
 * merged within one. Where the file is wrong, or gone where there's a copy, it throws, to be `CONFIG_INVALID`: nothing stands in for it.
 */
export type ReadSection = <Shape extends z.ZodRawShape>(
  section: ConfigSection<Shape>,
) => Promise<z.output<z.ZodObject<Shape, z.core.$strict>>>;

export const configFileTextSchema = defaultBranded("ConfigFileText", z.string()).schema();
/** What the file holds, or its backup, as it was found: nothing there, its text, or there and not read. */
export const configFileFoundSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("absent") }),
  /** `writtenAt`: when the file was last changed, for the line that says how old a backup is (cl-rp1/459#2). */
  z.strictObject({ is: z.literal("text"), text: configFileTextSchema, writtenAt: timestampSchema }),
  z.strictObject({ is: z.literal("not-read"), why: configWhyFreeTextSchema }),
]);
export type ConfigFileFound = Inferred<typeof configFileFoundSchema>;

/** JSON as the file has it, readonly all the way down: `DeepReadonly` can't be asked of a type that holds itself (slice-040a). */
export type JsonInFile =
  | Exclude<z.core.util.JSONType, object>
  | readonly JsonInFile[]
  | { readonly [name in z.input<typeof settingNameSchema>]: JsonInFile };

/**
 * A section as the one list holds it, with no shape in its type: sections of different shapes don't come to one type,
 * since `comesTo` takes its own section's settings.
 */
export interface DeclaredSection {
  readonly name: Inferred<typeof sectionNameSchema>;
  /** The settings with this section of the file over what's shipped, and what's wrong there. The shape is tried on the two together. */
  readonly standing: (inFile: JsonInFile | undefined) => ConfigShown;
}

/**
 * The file, judged once, with its copy beside it: the one place that decides what's in force. Pure.
 *
 * - **The file is right:** it's in force. `keep` is its text where the backup's differs, else null.
 * - **It's wrong, in any part:** nothing is in force. `keep` is null.
 * - **No file, and no copy:** everything as shipped. **No file, and a copy, one that can't be read too:** `gone`, and nothing in force.
 */
export type JudgeConfig = (
  sections: readonly DeclaredSection[],
  file: ConfigFileFound,
  backup: ConfigFileFound,
) => {
  readonly shown: ConfigShown;
  readonly inForce: "file" | "shipped" | "nothing";
  readonly keep: Inferred<typeof configFileTextSchema> | null;
};

/**
 * `declared(section)`: the only way into the list, taking a section while its own shape is known. It throws, naming the
 * setting, for a shape that would fill one in by itself, by a default or by letting it be left out: what's shipped has
 * one home, and the list has no shape for a test to look at (cl-vk7/386#1).
 */
export type DeclareSection = <Shape extends z.ZodRawShape>(
  section: ConfigSection<Shape>,
) => DeclaredSection;

/** The section `branchNaming`: what kind of branch one is by its name, from `dalbo/branches.json`. Its first reader is slice-003c. */
const branchLine = z.string().min(1);
const branchKindNameSchema = defaultBranded(
  "BranchKindName",
  z.string().regex(/^[a-z]+$/u),
).schema();
const matchedBy = { kind: branchKindNameSchema };
export const branchNamingSectionSchema = z.strictObject({
  /** Tried in order, the first that matches: a name whole, or a pattern. */
  nameRules: z
    .array(
      z.union([
        z.strictObject({
          name: defaultBranded("BranchRuleName", branchLine).schema(),
          ...matchedBy,
        }),
        z.strictObject({
          pattern: defaultBranded("BranchPattern", branchLine).schema(),
          ...matchedBy,
        }),
      ]),
    )
    .min(1),
  branchKinds: z.record(
    branchKindNameSchema,
    z.strictObject({
      about: defaultBranded("BranchKindFreeText", branchLine).schema(),
      commits: defaultBranded("BranchCommitsFreeText", branchLine).schema(),
      reaches: defaultBranded("BranchReachesFreeText", branchLine).schema().nullable(),
      reviewed: z.boolean(),
    }),
  ),
});
