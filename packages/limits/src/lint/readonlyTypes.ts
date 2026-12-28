import { type RepoPath, repoPathSchema } from "#src/report.ts";

/**
 * The two rules that keep a function from changing what it's given (slice-040a), as `oxlint.config.ts` sets them, and the
 * sections of the code still to be cleared of each. **A section is one folder: a package's `src` or `bin`, one kind of its
 * tests, or in `dalbo` a folder of `src/`.** A daily clears one and takes its line out, and none is ever added. Never two
 * folders in one line: how many there are is approved, in `switched-off-checks.approved.json`.
 */

/** Where a type let by is from, as the rule takes it. */
const from = <Where extends "lib" | "package">(where: Where) => ({ from: where });

/**
 * `prefer-readonly-parameter-types`' options. What may be given though it can be changed is a library's, never one of ours
 * (Design 5), and by where it's from, so none of ours by the same name is let by: zod's brand, whose field isn't readonly, and
 * its own classes; `ts-morph`'s, since to change what it's given is what a codemod does (slice-064a); and what JavaScript and Node have that nobody here changes. **What the rule can't see, for reviews:** a field
 * of a mapped type, as `Record`'s or a zod object's own output, passes though it can be changed; a list in one doesn't.
 * `Inferred` and `DeepReadonly`, from `dalbo-brands`, are readonly all the way down.
 */
export const READONLY_PARAMETERS = {
  allow: [
    {
      ...from("package"),
      package: "zod",
      name: ["$RefinementCtx", "$brand", "ZodObject", "ZodType"],
    },
    {
      ...from("package"),
      package: "vitest",
      name: ["TestUserConfig", "InlineConfig", "UserConfig", "UserWorkspaceConfig"],
    },
    {
      ...from("package"),
      package: "ts-morph",
      name: [
        "AwaitExpression",
        "CallExpression",
        "Identifier",
        "ParameterDeclaration",
        "Project",
        "SourceFile",
        "Symbol",
        "Type",
      ],
    },
    {
      ...from("lib"),
      name: ["ArrayBuffer", "Date", "Error", "RegExp", "RegExpExecArray", "URL", "Uint8Array"],
    },
    { ...from("package"), package: "@types/node", name: ["Buffer"] },
  ],
  ignoreInferredTypes: true,
  treatMethodsAsReadonly: true,
};

/** `no-restricted-types`' options: `treatMethodsAsReadonly` lets a plain `Map` and `Set` by, so the words are refused (Design 6). */
export const READONLY_COLLECTIONS = {
  types: {
    Map: "write ReadonlyMap: what's given one can't change it. A function may still fill a new Map() of its own (slice-040a)",
    Set: "write ReadonlySet: what's given one can't change it. A function may still fill a new Set() of its own (slice-040a)",
  },
};

/** Where a parameter's type may still be one that can be changed. */
export const PARAMETERS_TO_CLEAR: readonly RepoPath[] = [
  "packages/brands/src",
  "packages/dalbo/bin",
  "packages/dalbo/src/adapters",
  "packages/dalbo/src/catalog",
  "packages/dalbo/src/cli",
  "packages/dalbo/src/commands",
  "packages/dalbo/src/commits",
  "packages/dalbo/src/facts",
  "packages/dalbo/src/pages",
  "packages/dalbo/src/poll",
  "packages/dalbo/src/recording",
  "packages/dalbo/src/sliks",
  "packages/dalbo/tests/helpers",
  "packages/dalbo/tests/integration",
  "packages/dalbo/tests/property",
  "packages/dalbo/tests/stress",
  "packages/dalbo/tests/unit",
  "packages/facts/shared-test",
  "packages/facts/src",
  "packages/facts/tests/unit",
  "packages/limits/tests/helpers",
  "packages/limits/tests/unit",
  "packages/lint/src",
  "packages/store-evolu/src",
  "packages/store-evolu/tests/unit",
  "packages/store-json/tests/unit",
  "packages/store-sqlite/src",
  "packages/store-sqlite/tests/unit",
  "packages/vitest-preset/bin",
  "packages/vitest-preset/tests/unit",
].map((section) => repoPathSchema.parse(section));

/** Where a `Map` or a `Set` may still be written as a type. */
export const COLLECTIONS_TO_CLEAR: readonly RepoPath[] = [
  "packages/brands/tests/unit",
  "packages/dalbo/src/adapters",
  "packages/dalbo/src/cli",
  "packages/dalbo/src/facts",
  "packages/dalbo/src/pages",
  "packages/dalbo/tests/helpers",
  "packages/dalbo/tests/integration",
  "packages/dalbo/tests/unit",
  "packages/facts/shared-test",
  "packages/store-json/shared-test",
  "packages/store-json/src",
  "packages/store-json/tests/unit",
].map((section) => repoPathSchema.parse(section));

/** The two rules, by the names the lint has for them. */
type ReadonlyRule = "typescript/no-restricted-types" | "typescript/prefer-readonly-parameter-types";

/** One section let by one of the two, as the lint's config takes it. */
interface SectionLetBy {
  readonly files: [RepoPath];
  readonly rules?: Readonly<Partial<Record<ReadonlyRule, "off">>>;
}

/** Every file of `section`, however deep. */
const allOf = (section: RepoPath): [RepoPath] => [repoPathSchema.parse(`${section}/**`)];

/** Every section still to be cleared, a block each, so taking one out is one fewer switched off (slice-040a, Design 2). */
export const SECTIONS_TO_CLEAR: readonly SectionLetBy[] = [
  ...PARAMETERS_TO_CLEAR.map((section): SectionLetBy => ({
    files: allOf(section),
    rules: { "typescript/prefer-readonly-parameter-types": "off" },
  })),
  ...COLLECTIONS_TO_CLEAR.map((section): SectionLetBy => ({
    files: allOf(section),
    rules: { "typescript/no-restricted-types": "off" },
  })),
];
