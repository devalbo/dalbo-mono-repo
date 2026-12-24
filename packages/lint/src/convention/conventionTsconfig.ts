// Copied from bfg-mono-repo, tooling/scripts/src/packages/conventionTsconfig.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import { isDeepStrictEqual } from "node:util";
import type { Inferred } from "@brute-force-games/brands";
import { freeText } from "@brute-force-games/brands";
import { z } from "zod";
import type { DependencyName } from "#src/catalog/catalog.ts";
import type { WorkspacePackage } from "#src/workspace/workspacePackage.ts";
import type { ConventionFinding } from "./conventionFindings.ts";
import { findingWhatSchema } from "./conventionFindings.ts";

/**
 * config-by-convention's compiler options (the user, 2026-11-24: "Weakens a shared rule"): a
 * package's own tsconfig.json or tsconfig.build.json setting what the base commits to otherwise, a
 * strict flag off, or a `lib` other than its preset's, and extending anything but a preset (a site,
 * site-setup's published tsconfig). One the user approved is in the approved list.
 */

/** The options the base commits every package to, each at the base's value. */
const committedSchema = z.enum([
  "target",
  "module",
  "moduleResolution",
  "verbatimModuleSyntax",
  "isolatedModules",
  "erasableSyntaxOnly",
  "strict",
  "noFallthroughCasesInSwitch",
  "noImplicitOverride",
  "noImplicitReturns",
  "noUnusedLocals",
  "noUnusedParameters",
  "noUncheckedIndexedAccess",
  "exactOptionalPropertyTypes",
  "allowUnreachableCode",
  "allowUnusedLabels",
  "forceConsistentCasingInFileNames",
]);

/** The flags `strict` turns on, none of which a package turns off. */
const strictFamilySchema = z.enum([
  "noImplicitAny",
  "strictNullChecks",
  "strictFunctionTypes",
  "strictBindCallApply",
  "strictPropertyInitialization",
  "noImplicitThis",
  "useUnknownInCatchVariables",
  "alwaysStrict",
  "strictBuiltinIteratorReturn",
]);

/** A compiler option's name, and its value as a tsconfig gives it. */
const optionWordsSchema = freeText("a compiler option's value, or one of a list's");
const optionsSchema = z.record(
  freeText("a compiler option's name"),
  z.union([z.boolean(), optionWordsSchema, z.array(optionWordsSchema)]),
);
type Options = Inferred<typeof optionsSchema>;

/** A tsconfig as far as the check reads it: what it extends, and the options it sets itself. */
const tsconfigSchema = z.looseObject({
  extends: z
    .union([freeText("a config it extends"), z.array(freeText("a config it extends"))])
    .optional(),
  compilerOptions: optionsSchema.optional(),
});
type Tsconfig = Inferred<typeof tsconfigSchema>;

/** Which of typescript-config's presets, or a site's base, a tsconfig extends. */
type Preset = "base" | "browser" | "tests" | "build" | "site" | "own";

/** A package's tsconfigs the check reads, each where the package has it. */
const tsconfigFileSchema = z.enum(["tsconfig.json", "tsconfig.build.json"]);

/** One of a package's tsconfigs: its file's name and what it says. */
interface PackageTsconfig {
  readonly name: DependencyName;
  readonly folder: WorkspacePackage["folder"];
  readonly file: Inferred<typeof tsconfigFileSchema>;
  readonly config: Tsconfig;
}

/** The base's options, and each preset's `lib`, read from typescript-config. */
interface Presets {
  readonly base: Options;
  readonly libs: Readonly<Partial<Record<Preset, Options[keyof Options] | undefined>>>;
}

/** The preset one of a tsconfig's `extends` names. */
const presetOf = (
  extended: Inferred<typeof findingWhatSchema>,
  folder: PackageTsconfig["folder"],
): Preset | undefined => {
  if (extended === "./tsconfig.json") {
    return "own";
  }
  const preset = /tsconfig\.(?<preset>base|browser|tests|build)\.json$/u.exec(extended)?.groups
    ?.preset;
  if (preset === "base" || preset === "browser" || preset === "tests" || preset === "build") {
    return preset;
  }
  return folder.startsWith("sites/") && extended === "@brute-force-games/site-setup/tsconfig.json"
    ? "site"
    : undefined;
};

/** A finding of `tsconfig`'s on `what`, said in `words`. */
const findingOf = (
  { name, folder, file }: PackageTsconfig,
  what: ConventionFinding["what"],
  words: ConventionFinding["words"],
): ConventionFinding => ({
  name,
  folder,
  kind: "compiler-option",
  what,
  words: `✗ ${folder}/${file}: ${words}`,
});

/** `tsconfig`'s presets, and each `extends` that names none. */
const extendsFindings = (tsconfig: PackageTsconfig) => {
  const extended = [tsconfig.config.extends ?? []].flat();
  const presets = extended.map((each) => presetOf(each, tsconfig.folder));
  const strays = extended.filter((_each, at) => presets[at] === undefined);
  return {
    presets: presets.filter((each) => each !== undefined),
    findings: strays.map((each) =>
      findingOf(
        tsconfig,
        findingWhatSchema.parse("extends"),
        `extends ${each}, not one of typescript-config's presets`,
      ),
    ),
  };
};

/** The value `options` give `name`, if they set it. */
const optionIn = (options: Options | undefined, name: Inferred<typeof findingWhatSchema>) =>
  Object.entries(options ?? {}).find(([key]) => key === name)?.[1];

/** Each option `tsconfig` sets that loosens what the base commits to, or a strict flag off. */
const optionFindings = (
  tsconfig: PackageTsconfig,
  { base }: Presets,
): readonly ConventionFinding[] =>
  Object.entries(tsconfig.config.compilerOptions ?? {}).flatMap(([key, value]) => {
    const option = findingWhatSchema.parse(key);
    const held = optionIn(base, option);
    if (committedSchema.safeParse(option).success && !isDeepStrictEqual(value, held)) {
      return [
        findingOf(
          tsconfig,
          option,
          `sets ${option} to ${JSON.stringify(value)}, not the base's ${JSON.stringify(held)}`,
        ),
      ];
    }
    return strictFamilySchema.safeParse(option).success && value === false
      ? [findingOf(tsconfig, option, `turns ${option} off, which strict holds on`)]
      : [];
  });

/** `tsconfig`'s own `lib`, if it sets one other than its preset's. */
const libFindings = (
  tsconfig: PackageTsconfig,
  presets: readonly Preset[],
  { libs }: Presets,
): readonly ConventionFinding[] => {
  const lib = optionIn(tsconfig.config.compilerOptions, findingWhatSchema.parse("lib"));
  const preset = presets.find((each) => libs[each] !== undefined);
  const expected = preset === undefined ? undefined : libs[preset];
  return lib === undefined || isDeepStrictEqual(lib, expected)
    ? []
    : [
        findingOf(
          tsconfig,
          findingWhatSchema.parse("lib"),
          `sets lib to ${JSON.stringify(lib)}, not its preset's ${JSON.stringify(expected)}`,
        ),
      ];
};

/** One tsconfig's findings, and the presets it extends. */
interface TsconfigReading {
  readonly presets: readonly Preset[];
  readonly findings: readonly ConventionFinding[];
}

/** config-by-convention's findings in one of a package's tsconfigs, and the presets it extends. */
const tsconfigFindings = (tsconfig: PackageTsconfig, presets: Presets): TsconfigReading => {
  const extended = extendsFindings(tsconfig);
  return {
    presets: extended.presets,
    findings: [
      ...extended.findings,
      ...optionFindings(tsconfig, presets),
      ...libFindings(tsconfig, extended.presets, presets),
    ],
  };
};

export type { PackageTsconfig, Preset, Presets, Tsconfig };
export { optionsSchema, tsconfigFileSchema, tsconfigFindings, tsconfigSchema };
