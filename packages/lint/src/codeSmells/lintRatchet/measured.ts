import { Buffer } from "node:buffer";
import { isDeepStrictEqual } from "node:util";
import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import { BUCKETED, optionsLetBy, type RuleOptions } from "#src/codeSmells/bucket/bucketed.ts";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import type { LintRule } from "#src/lintCounts/lintCounts.contract.ts";
import { type LintMeasured, lintMeasuredSchema } from "./lintRatchet.contract.ts";

/**
 * What the counts are measured by, read from oxlint's own reading of a config, `--print-config` (slice-023b1): each design rule's options,
 * where each is on, and what's left out, with every `overrides` block in.
 */

/** Each design rule a smell of `code-smells` counts already, with that smell: devalbo's word names another. */
const COUNTED_BY_SMELL = { "closed-sets/no-unexplained-as-const": "as-const" };

export const configPrintedSchema = defaultBranded("LintConfigPrinted", z.string()).schema();
export type ConfigPrinted = Inferred<typeof configPrintedSchema>;

const globSchema = defaultBranded("LintGlob", z.string().min(1)).schema();
type Glob = Inferred<typeof globSchema>;
const globsSchema = z
  .array(globSchema)
  .nullish()
  .transform((globs) => globs ?? []);
const levelSchema = z.enum(["allow", "warn", "deny"]);
const optionSchema = z.json();
const setSchema = z.union([
  levelSchema.transform((level) => ({ level, options: [] })),
  z.tuple([levelSchema], optionSchema).transform(([level, ...options]) => ({ level, options })),
]);
const rulesSchema = z
  .record(defaultBranded("PrintedLintRule", z.string()).schema(), setSchema)
  .nullish()
  .transform((rules) => rules ?? {});
const configSchema = z.object({
  rules: rulesSchema,
  overrides: z
    .array(z.object({ files: globsSchema, excludeFiles: globsSchema, rules: rulesSchema }))
    .nullish()
    .transform((blocks) => blocks ?? []),
  ignorePatterns: globsSchema,
});

/** One place a config sets a rule: at its top, with no `files`, or in a block of `overrides`. */
interface Block {
  readonly level: Inferred<typeof levelSchema>;
  readonly options: readonly z.input<typeof optionSchema>[];
  readonly files: readonly Glob[];
  readonly excludeFiles: readonly Glob[];
}

/** A rule's full name, as the settings have it: eslint's are printed with no plugin, and `jsx-a11y` with a `_`. */
const nameOf = (said: ReturnType<ShownWords["trim"]>) => {
  const [plugin = "", name] = said.split("/");
  return name === undefined ? `eslint/${plugin}` : `${plugin.replaceAll("_", "-")}/${name}`;
};

/** A config read back: each place it sets each rule, in its order, and what it leaves out whole. */
interface Read {
  readonly blocksOf: (rule: LintRule) => readonly Block[];
  readonly leftOut: readonly Glob[];
}
const readBack = (config: ConfigPrinted): Read => {
  const { rules, overrides, ignorePatterns } = configSchema.parse(JSON.parse(config));
  const blocks = Map.groupBy(
    [{ files: [], excludeFiles: [], rules }, ...overrides].flatMap(
      ({ files, excludeFiles, rules: set }) =>
        Object.entries(set).map(([name, how]) => ({
          rule: nameOf(name),
          block: { ...how, files, excludeFiles },
        })),
    ),
    ({ rule }) => rule,
  );
  return {
    blocksOf: (rule) => (blocks.get(rule) ?? []).map(({ block }) => block),
    leftOut: ignorePatterns,
  };
};

/** Each design rule, by name. */
export const DESIGN = DAILY_RULES.filter(({ mark }) => mark === "design").map(({ rule }) => rule);

const inByteOrder = (globs: readonly Glob[]) =>
  [...new Set(globs)].toSorted((one, other) =>
    Buffer.compare(Buffer.from(one), Buffer.from(other)),
  );

/** A rule on everywhere is its options, or null; one set in places is each of them, as the config has it. */
const settingOf = (blocks: readonly Block[]) => {
  const [first, ...rest] = blocks;
  const everywhere = first?.files.length === 0 && first.level !== "allow" && rest.length === 0;
  if (everywhere) return first.options.length === 0 ? null : first.options;
  return blocks.map(({ level, ...where }) => ({ ...where, on: level !== "allow" }));
};

/** What the dailies' config measures by, `overrides` and all. */
export const measuredIn = (daily: ConfigPrinted): LintMeasured => {
  const { blocksOf, leftOut } = readBack(daily);
  return lintMeasuredSchema.parse({
    designRules: Object.fromEntries(DESIGN.map((rule) => [rule, settingOf(blocksOf(rule))])),
    countedBySmell: COUNTED_BY_SMELL,
    forLater: BUCKETED,
    leftOut: inByteOrder([
      ...leftOut,
      ...DESIGN.flatMap((rule) => blocksOf(rule).flatMap(({ excludeFiles }) => excludeFiles)),
    ]),
  });
};

const oneWaySchema = z
  .array(z.array(optionSchema))
  .refine(
    ([first, ...rest]) => rest.every((way) => isDeepStrictEqual(way, first)),
    "a rule with finds for later is set more than one way",
  );
/** A rule's options, the same wherever the dailies' config has it on: with two ways there'd be no telling which find is by which. */
export const optionsIn = (daily: ConfigPrinted, rule: LintRule): RuleOptions => {
  const ways = readBack(daily)
    .blocksOf(rule)
    .filter(({ level }) => level !== "allow")
    .map(({ options }) => options);
  const [first = []] = oneWaySchema.parse(ways);
  return first;
};

/** A folder left out, the same however it's written: `/a/b`, or `a/b/**`. */
const folderOf = (glob: Glob) => glob.replace(/^\//u, "").replace(/\/\*\*$/u, "");
const EVERY_FILE: readonly Glob[] = [globSchema.parse("**/*")];

/**
 * The design rules the check's own config holds as errors, wherever the dailies' reads each, at its settings. One held looser, as
 * `eslint/max-depth` at 4 and not 3, or turned off somewhere, isn't held. One with finds for later is, with what lets those by or without.
 */
export const errorsIn = (check: ConfigPrinted, daily: ConfigPrinted): readonly LintRule[] => {
  const [held, counted] = [readBack(check), readBack(daily)];
  const leftOut = new Set(counted.leftOut.map(folderOf));
  const covers = (rule: LintRule, error: Block, find: Block) =>
    error.level === "deny" &&
    [find.options, optionsLetBy(rule, find.options)].some((options) =>
      isDeepStrictEqual(error.options, options),
    ) &&
    isDeepStrictEqual(
      error.files.length === 0 ? EVERY_FILE : error.files,
      find.files.length === 0 ? EVERY_FILE : find.files,
    ) &&
    error.excludeFiles.every(
      (glob) => find.excludeFiles.includes(glob) || leftOut.has(folderOf(glob)),
    );
  return DESIGN.filter((rule) => {
    const [errors, finds] = [held.blocksOf(rule), counted.blocksOf(rule)];
    return (
      finds.length > 0 &&
      finds.every((find) => errors.some((error) => covers(rule, error, find))) &&
      errors.every((error) => finds.some((find) => covers(rule, error, find)))
    );
  });
};
