/** From bfg-mono-repo's tooling/scripts/src/packages/conventionTsconfig.ts at 7ce6e0de0. */
import { isDeepStrictEqual } from "node:util";
import { type Inferred, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import {
  type ConventionFinding,
  type TsconfigPart,
  tsconfigPartSchema,
} from "./conventionFindings.ts";

/**
 * One tsconfig of a package's against the shared one it extends (slice-023f): an option the shared file sets, set otherwise;
 * a flag of `strict`'s turned off; something else extended, or nothing; and an `include` that isn't every package's.
 */

/** What a tsconfig's `extends` says, one or a list, as it's written. */
const extendsSchema = z
  .union([filePathSchema, z.array(filePathSchema)])
  .optional()
  .transform((given): readonly FilePath[] => (given === undefined ? [] : [given].flat()));

/** An option's value, as JSON has it. */
const optionValueSchema = z.json().transform((value) => shownWords(JSON.stringify(value)));

/** A tsconfig as far as it's read. */
export const tsconfigSchema = z.looseObject({
  extends: extendsSchema,
  compilerOptions: z
    .record(tsconfigPartSchema, optionValueSchema)
    .default({})
    .transform((options) =>
      Object.entries(options).map(([part, value]) => ({
        part: tsconfigPartSchema.parse(part),
        value,
      })),
    ),
  include: z.array(filePathSchema).optional(),
  exclude: z.array(filePathSchema).optional(),
  files: z.array(filePathSchema).optional(),
});
export type Tsconfig = Inferred<typeof tsconfigSchema>;
export type TsconfigOptions = Tsconfig["compilerOptions"];

/** The flags `strict` turns on, none of which a package turns off. */
const strictFlagSchema = z.enum([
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

/** A package's tsconfig, and what it's held to. */
export interface TsconfigJudged {
  readonly folder: FilePath;
  readonly file: FilePath;
  readonly config: Tsconfig;
  /** The options of the shared files it extends, one after another: the last to set one has it. */
  readonly held: TsconfigOptions;
  /** What it extends that's neither shared nor its own package's. */
  readonly strays: readonly FilePath[];
  /** The list its `include` has to be, or null where it may be any. */
  readonly include: readonly FilePath[] | null;
}

const optionIn = (options: TsconfigOptions, name: TsconfigPart) =>
  options.findLast(({ part }) => part === name)?.value;

const STRICT = tsconfigPartSchema.parse("strict");

const optionWords = ({ config, held }: TsconfigJudged) =>
  config.compilerOptions.flatMap(({ part, value }) => {
    const shared = optionIn(held, part);
    if (shared !== undefined)
      return isDeepStrictEqual(JSON.parse(value), JSON.parse(shared))
        ? []
        : [
            {
              part,
              says: `sets ${part} to ${value}, not the shared ${shared}`,
            },
          ];
    return strictFlagSchema.safeParse(part).success &&
      value === "false" &&
      optionIn(held, STRICT) === "true"
      ? [{ part, says: `turns ${part} off, which strict holds on` }]
      : [];
  });

const extendsWords = ({ config, strays }: TsconfigJudged) => {
  const part = tsconfigPartSchema.parse("extends");
  if (config.extends.length === 0) return [{ part, says: "extends none of the shared files" }];
  return strays.map((stray) => ({ part, says: `extends ${stray}, not one of the shared files` }));
};

/** What's type-checked, where the repo has one list for them all: nothing leaves a file out of it. */
const includeWords = ({ config, include }: TsconfigJudged) => {
  if (include === null) return [];
  const others = Object.entries({ exclude: config.exclude, files: config.files }).flatMap(
    ([key, given]) =>
      given === undefined
        ? []
        : [
            {
              part: tsconfigPartSchema.parse(key),
              says: `has ${key} ${JSON.stringify(given)}, where include alone says what's checked`,
            },
          ],
  );
  return isDeepStrictEqual(config.include, include)
    ? others
    : [
        {
          part: tsconfigPartSchema.parse("include"),
          says: `includes ${JSON.stringify(config.include ?? null)}, not every package's ${JSON.stringify(include)}`,
        },
        ...others,
      ];
};

export const tsconfigFindings = (judged: TsconfigJudged): readonly ConventionFinding[] =>
  [...extendsWords(judged), ...optionWords(judged), ...includeWords(judged)].map(
    ({ part, says }) => ({
      kind: "tsconfig",
      folder: judged.folder,
      part,
      words: shownWords(`✗ ${judged.file}: ${says}`),
    }),
  );
