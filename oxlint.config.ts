import { globSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { dirname, join } from "node:path";
import {
  COLLECTIONS_TO_CLEAR,
  type FolderPath,
  folderPathSchema,
  limitOverrides,
  overridesOf,
  packageJsonSchema,
  PACKAGE_RULES,
  packageFolderSchema,
  type PackageLimits,
  PARAMETERS_TO_CLEAR,
  READONLY_COLLECTIONS,
  READONLY_PARAMETERS,
  sharedLimitRules,
} from "./packages/limits/src/index.ts";
import { AT_NONE_OVERRIDES, AT_NONE_PLUGINS } from "./packages/lint/src/lintCounts/dailyLint.ts";
import { kindWithFolderSchema } from "./packages/vitest-preset/src/tags/kinds.contract.ts";
import { defineConfig, type DummyRuleMap, type OxlintOverride } from "oxlint";

/**
 * The repo's lint (slice-017, Design 2): what .oxlintrc.json held until then, word for word, with
 * the style guide's size limits written in, read from packages/limits, where pedantic's defaults
 * held them unwritten before (backlog item 87): a file's and a function's lines, each package by
 * its own where its package.json gives one, and the three other size rules pedantic holds at
 * today's values, so an oxlint upgrade can't move them unseen. oxlint 1.98.0 finds this file itself.
 * packages/limits is imported by its path, not as a dependency of the root, which moon's layers
 * keep from depending on a library.
 */

/** A package glob in pnpm-workspace.yaml's `packages:` list. */
const WORKSPACE_GLOB = /^ {2}- (?<glob>[^!\s#][^\s#]*)\s*$/u;

/** Each workspace package, by its folder, with the overrides its package.json gives. */
const workspacePackages = (root: FolderPath): readonly PackageLimits[] =>
  readFileSync(join(root, "pnpm-workspace.yaml"), "utf8")
    .split("\n")
    .flatMap((line) => WORKSPACE_GLOB.exec(line)?.groups?.["glob"] ?? [])
    .flatMap((glob) => globSync(`${glob}/package.json`, { cwd: root }))
    .map((path) => {
      const json = packageJsonSchema.parse(JSON.parse(readFileSync(join(root, path), "utf8")));
      return { folder: packageFolderSchema.parse(dirname(path)), overrides: overridesOf(json) };
    });

/** The size rules pedantic holds besides the two limits, at the values it held them by. */
const OTHER_SIZES: DummyRuleMap = {
  "max-classes-per-file": ["error", { max: 1, ignoreExpressions: false }],
  "max-depth": ["error", { max: 4 }],
  "max-nested-callbacks": ["error", { max: 10 }],
};

/** Why a test can't make its own temp folder (slice-022a, A13). */
const TEMP_FOLDER_RULE =
  "a test's temp folder is made by dalbo-vitest-preset's tempFolder, which removes it at its file's end (slice-022a, A13)";

/**
 * The fences, each written once: an override takes those it holds, since the last to match a file replaces the rest.
 * A `*` stops at a `/`, so one on a name takes what's deeper too, as `node:fs/promises` (cl-rv1/380#1). A `group` matches
 * at any depth, as .gitignore does, so Node's bare names are a `regex`: `events` alone would refuse our `./events`
 * (cl-rv1/385#2). Each is held by packages/limits/tests/unit/fences.test.ts, whose table a new one's rows go in.
 */
const FENCES = {
  node: {
    regex: String.raw`^(?:node:|(?:${builtinModules.join("|")})(?:/|$))`,
    message:
      "dalbo is to run in browsers: a file free of Node stays free of it, and Node is put behind an adapter or a Node store (slice-003a2a, Design 8; slice-031b)",
  },
  sqlite: {
    group: ["node:sqlite"],
    message:
      "dalbo opens SQLite one way: only dalbo-store-sqlite's src/sqliteFile.ts imports node:sqlite, by openedSqlite (slice-033, Design 1), and dalbo-shared-dalbo-folder's src/node/sqlite.ts for the computer's record (slice-031h2)",
  },
  store: {
    group: ["dalbo-store-sqlite"],
    message:
      "dalbo-store-interface is what dalbo asks: only its src/adapters names SQLite's (062a)",
  },
  evolu: {
    group: ["@evolu/*", "@evolu/*/**"],
    message:
      "Evolu stays behind its fence: only dalbo-store-evolu imports it (slice-003a2a, Design 8; slice-031b)",
  },
  v1: {
    group: ["**/v1/*"],
    message:
      "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
  },
  // Types let these two through (slice-031b): the first reaches past a package's entry, the second its package.json.
  otherFolder: {
    regex: String.raw`^(?:\.\./)+(?:packages/)?[\w-]+/(?:src|shared-test|tests)/`,
    message:
      "a package is imported by its name, through its entry, never by its folder (slice-031b)",
  },
  ownTests: {
    regex: String.raw`^(?:#tests|(?:\.\./)+(?:shared-test|tests))/`,
    message:
      "a package's tests, and what they share, are never for its own src/ or bin/ (slice-031f)",
  },
  testsOnly: {
    group: ["dalbo/shared-test", "dalbo-*/shared-test", "dalbo-vitest-preset"],
    message: "what tests share is for tests alone, never for src/ or bin/ (slice-031b)",
  },
  storesTests: {
    group: ["dalbo-store-*/shared-test"],
    message:
      "a store's shared-test is for its own tests, by path, dalbo's, and the stores' together: never another package's (slice-031b)",
  },
  dalbosTests: {
    group: ["dalbo/shared-test"],
    message:
      "dalbo's shared-test is for dalbo-store-tests alone; dalbo's own tests take what they need by its path (slice-031b)",
  },
  parser: {
    group: ["vite", "**/switchedOff/**"],
    message:
      "this file loads the parser, and the lint's config is made from dalbo-limits' entry: it never loads one (slice-040, Design 2)",
  },
};
/** Imports a file may not make, and why, by name. */
type Fence = keyof typeof FENCES;

/** The rule that refuses each of `fences`, and the three every package's own code holds. */
const refusing = (...fences: readonly Fence[]): DummyRuleMap => ({
  "no-restricted-imports": [
    "error",
    {
      patterns: [
        ...fences.map((fence) => FENCES[fence]),
        FENCES.otherFolder,
        FENCES.testsOnly,
        FENCES.ownTests,
      ],
    },
  ],
});

/** Evolu's own times, read nowhere but in its store. */
const NO_EVOLU_TIMES: DummyRuleMap = {
  "no-restricted-properties": [
    "error",
    ...["createdAt", "updatedAt"].map((property) => ({
      property,
      message: "Evolu's own times are its store's: dalbo reads a row's atTime (slice-003a2a, G1)",
    })),
  ],
};

const TEST_KINDS = kindWithFolderSchema.options;
/** One kind's tests, or `null`: what isn't in any kind's folder. */
type OwnKind = (typeof TEST_KINDS)[number] | null;

/** No kind of test from another's folder, nor from what they all share: a kind's task reruns for its own folder and the helpers alone (slice-031d). */
const otherKinds = (own: OwnKind) => ({
  regex: String.raw`^(?:#tests/|\.{1,2}/(?:\.\./)*(?:tests/)?)(?:${TEST_KINDS.filter((kind) => kind !== own).join("|")})/`,
  message:
    "a kind of test takes nothing from another kind's folder: what they share is in tests/helpers/ (slice-031d)",
});

/** What a test may not import: Node's ways to make a temp folder, another package by its folder, `fences`, and what else `kinds` has. */
const inTests = (kinds: readonly OwnKind[], ...fences: readonly Fence[]): DummyRuleMap => ({
  "no-restricted-imports": [
    "error",
    {
      paths: ["node:fs", "node:fs/promises", "fs", "fs/promises"].map((name) => ({
        name,
        importNames: ["mkdtemp", "mkdtempSync"],
        message: TEMP_FOLDER_RULE,
      })),
      patterns: [
        FENCES.otherFolder,
        ...fences.map((fence) => FENCES[fence]),
        ...kinds.map((own) => otherKinds(own)),
      ],
    },
  ],
});

/** Whose tests: every package's, or one that has fences of its own. */
type TestsFolder = "packages/*/tests" | "packages/dalbo/tests" | "packages/store-tests/tests";

/** A package's tests under `folder`: `fences`, and each kind's own. */
const testsIn = (folder: TestsFolder, ...fences: readonly Fence[]) =>
  [null, ...TEST_KINDS].map((own) => ({
    files: [own === null ? `${folder}/**/*.ts` : `${folder}/${own}/**/*.ts`],
    rules: inTests([own], ...fences),
  }));

const CASES_IN_FULL = { allowDefaultCaseForExhaustiveSwitch: false };

export default defineConfig({
  jsPlugins: AT_NONE_PLUGINS,
  ignorePatterns: [
    "archive",
    "dist",
    "coverage",
    // At the root alone: written bare, each is met at any depth, and a package's own `docs` was never linted (slice-040).
    "/legacy",
    "/docs",
    "/ideas",
    "assets-src",
    ".astro",
  ],
  // A rule at `warn` fails as one at `error` does, however the lint is run (slice-040).
  options: { denyWarnings: true },
  categories: { correctness: "error", suspicious: "error", pedantic: "error" },
  rules: {
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/no-unnecessary-condition": "error",
    // A `switch` that lists every case has no `default` (item 270); the second wants one: `flow/no-bare-return-beside-value` instead (slice-023j).
    "typescript/switch-exhaustiveness-check": ["error", CASES_IN_FULL],
    "typescript/consistent-return": "off",
    "typescript/prefer-readonly-parameter-types": ["error", READONLY_PARAMETERS],
    "typescript/no-restricted-types": ["error", READONLY_COLLECTIONS],
    "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    ...sharedLimitRules(),
    ...OTHER_SIZES,
  },
  overrides: [
    // Each design rule at none, bfg's own plugins' too; the rest are held to lint-counts.approved.json (slice-023b1).
    ...AT_NONE_OVERRIDES,
    // Each package's own code, by its row in PACKAGE_RULES: Node only where the row says, and SQLite in the files named below alone.
    ...PACKAGE_RULES.map(({ folder, node }) => ({
      files: [`${folder}/src/**/*.ts`, `${folder}/bin/**/*.ts`],
      rules: refusing(node ? "sqlite" : "node"),
    })),
    { files: ["packages/brands/bin/*.ts", "packages/limits/bin/*.ts"], rules: refusing("sqlite") },
    // What this file loads of dalbo-limits, whole: its entry, and the packages' rules.
    {
      files: ["*", "lint/*", "packageRules/*"].map((name) => `packages/limits/src/${name}.ts`),
      rules: refusing("node", "parser"),
    },
    {
      files: ["packages/facts/src/**/*.ts", "packages/store-json/src/**/*.ts"],
      rules: { ...refusing("node", "evolu", "v1"), ...NO_EVOLU_TIMES },
    },
    {
      files: ["packages/dalbo/src/**/*.ts", "packages/dalbo/bin/**/*.ts"],
      rules: { ...refusing("sqlite", "store", "evolu", "v1"), ...NO_EVOLU_TIMES },
    },
    { files: ["packages/dalbo/src/adapters/**/*.ts"], rules: refusing("sqlite", "evolu", "v1") },
    {
      files: ["packages/dalbo/src/facts/**/*.ts"],
      rules: refusing("evolu", "node", "store", "v1"),
    },
    // Node's stores: each that uses it, by name.
    {
      files: ["backup", "bringUp", "look", "make", "rebuild"].map(
        (name) => `packages/dalbo/src/facts/layout/${name}.ts`,
      ),
      rules: refusing("sqlite", "store", "evolu", "v1"),
    },
    // Evolu's store, the one that reads Evolu's own times: free of Node but for the four that use it, by name.
    { files: ["packages/store-evolu/src/**/*.ts"], rules: refusing("node", "v1") },
    {
      files: ["app", "evoluRelay", "files", "madeWhole"].map(
        (name) => `packages/store-evolu/src/node/${name}.ts`,
      ),
      rules: refusing("sqlite", "v1"),
    },
    // The migration's classifier and review are pure; Node stays in readOld.ts, its one reader of a store (slice-003a2a).
    {
      files: ["packages/dalbo/src/facts/migrating/*.ts"],
      rules: refusing("evolu", "node", "store"),
    },
    {
      files: ["packages/dalbo/src/facts/migrating/readOld.ts"],
      rules: refusing("sqlite", "store", "evolu"),
    },
    // SQLite's store: free of Node but for the two that name files, those that look after one, and the one that opens SQLite.
    {
      files: ["packages/store-sqlite/src/**/*.ts"],
      rules: { ...refusing("node", "evolu", "v1"), ...NO_EVOLU_TIMES },
    },
    {
      files: ["packages/store-sqlite/src/{sqliteStore,nodeLock,keeping/*}.ts"],
      rules: refusing("sqlite", "evolu", "v1"),
    },
    { files: ["packages/store-sqlite/src/sqliteFile.ts"], rules: refusing("evolu", "v1") },
    // The computer's shared record, whose one file that opens SQLite is its own (slice-031h2, Design 7).
    { files: ["packages/shared-dalbo-folder/src/node/sqlite.ts"], rules: refusing("evolu", "v1") },
    { files: ["packages/*/shared-test/**/*.ts"], rules: inTests([], "storesTests", "dalbosTests") },
    ...testsIn("packages/*/tests", "storesTests", "dalbosTests"),
    // These two put the stores together, so they set up from each store's; the second from dalbo's too.
    ...testsIn("packages/dalbo/tests", "dalbosTests"),
    ...testsIn("packages/store-tests/tests"),
    ...limitOverrides(workspacePackages(folderPathSchema.parse(import.meta.dirname))),
    // One block a section, so taking one out is one fewer switched off (slice-040a, Design 2).
    ...PARAMETERS_TO_CLEAR.map((section): OxlintOverride => ({
      files: [`${section}/**`],
      rules: { "typescript/prefer-readonly-parameter-types": "off" },
    })),
    ...COLLECTIONS_TO_CLEAR.map((section): OxlintOverride => ({
      files: [`${section}/**`],
      rules: { "typescript/no-restricted-types": "off" },
    })),
  ],
});
