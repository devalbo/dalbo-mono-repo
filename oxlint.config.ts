import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  limitOverrides,
  overridesOf,
  packageFolderSchema,
  sharedLimitRules,
} from "./packages/limits/src/index.ts";
import type { PackageLimits } from "./packages/limits/src/index.ts";
import { defineConfig } from "oxlint";
import type { DummyRuleMap } from "oxlint";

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
const workspacePackages = (root: string): readonly PackageLimits[] =>
  readFileSync(join(root, "pnpm-workspace.yaml"), "utf8")
    .split("\n")
    .flatMap((line) => WORKSPACE_GLOB.exec(line)?.groups?.["glob"] ?? [])
    .flatMap((glob) => globSync(`${glob}/package.json`, { cwd: root }))
    .map((path) => ({
      folder: packageFolderSchema.parse(dirname(path)),
      overrides: overridesOf(JSON.parse(readFileSync(join(root, path), "utf8"))),
    }));

/** The size rules pedantic holds besides the two limits, at the values it held them by. */
const OTHER_SIZES: DummyRuleMap = {
  "max-classes-per-file": ["error", { max: 1, ignoreExpressions: false }],
  "max-depth": ["error", { max: 4 }],
  "max-nested-callbacks": ["error", { max: 10 }],
};

/** Why a test can't make its own temp folder (slice-022a, A13). */
const TEMP_FOLDER_RULE =
  "a test's temp folder is made by dalbo-vitest-preset's tempFolder, which removes it at its file's end (slice-022a, A13)";

export default defineConfig({
  ignorePatterns: [
    "archive",
    "dist",
    "coverage",
    "legacy",
    "docs",
    "ideas",
    "assets-src",
    ".astro",
  ],
  categories: {
    correctness: "error",
    suspicious: "error",
    pedantic: "error",
  },
  rules: {
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/no-unnecessary-condition": "error",
    "typescript/prefer-readonly-parameter-types": "off",
    "typescript/consistent-type-assertions": [
      "error",
      {
        assertionStyle: "never",
      },
    ],
    ...sharedLimitRules(),
    ...OTHER_SIZES,
  },
  overrides: [
    {
      files: ["packages/dalbo/src/**/*.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["node:sqlite"],
                message:
                  "dalbo opens SQLite one way: only src/facts/sqliteFile.ts imports node:sqlite, by openedSqlite (slice-033, Design 1)",
              },
              {
                group: ["@evolu/*"],
                message:
                  "Evolu stays behind its fence: only src/facts/evolu*.ts and src/facts/evolu/ import it (slice-003a2a, Design 8)",
              },
              {
                group: ["**/v1/*"],
                message:
                  "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
              },
            ],
          },
        ],
        "no-restricted-properties": [
          "error",
          {
            property: "createdAt",
            message:
              "Evolu's own times are its store's: dalbo reads a row's atTime (slice-003a2a, G1)",
          },
          {
            property: "updatedAt",
            message:
              "Evolu's own times are its store's: dalbo reads a row's atTime (slice-003a2a, G1)",
          },
        ],
      },
    },
    {
      files: ["packages/dalbo/src/facts/**/*.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["@evolu/*"],
                message:
                  "Evolu stays behind its fence: only src/facts/evolu*.ts and src/facts/evolu/ import it (slice-003a2a, Design 8)",
              },
              {
                group: ["node:*"],
                message:
                  "src/facts is browser-ready but for its Node stores: put Node behind one (slice-003a2a, Design 8)",
              },
              {
                group: ["**/v1/*"],
                message:
                  "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
              },
            ],
          },
        ],
      },
    },
    {
      files: [
        "packages/dalbo/src/facts/sqliteStore.ts",
        "packages/dalbo/src/facts/sqlite/nodeLock.ts",
        "packages/dalbo/src/facts/layout/backup.ts",
        "packages/dalbo/src/facts/layout/bringUp.ts",
        "packages/dalbo/src/facts/layout/lock.ts",
        "packages/dalbo/src/facts/layout/look.ts",
        "packages/dalbo/src/facts/layout/make.ts",
        "packages/dalbo/src/facts/layout/migrations.ts",
        "packages/dalbo/src/facts/layout/rebuild.ts",
      ],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["node:sqlite"],
                message:
                  "dalbo opens SQLite one way: only src/facts/sqliteFile.ts imports node:sqlite, by openedSqlite (slice-033, Design 1)",
              },
              {
                group: ["@evolu/*"],
                message:
                  "Evolu stays behind its fence: only src/facts/evolu*.ts and src/facts/evolu/ import it (slice-003a2a, Design 8)",
              },
              {
                group: ["**/v1/*"],
                message:
                  "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/dalbo/src/facts/evolu*.ts", "packages/dalbo/src/facts/evolu/*.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["node:*"],
                message:
                  "src/facts is browser-ready but for its Node stores: put Node behind one (slice-003a2a, Design 8)",
              },
              {
                group: ["**/v1/*"],
                message:
                  "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
              },
            ],
          },
        ],
        "no-restricted-properties": "off",
      },
    },
    {
      files: [
        "packages/dalbo/src/facts/evolu/app.ts",
        "packages/dalbo/src/facts/evolu/evoluNode.ts",
        "packages/dalbo/src/facts/evolu/evoluRelay.ts",
        "packages/dalbo/src/facts/evolu/files.ts",
        "packages/dalbo/src/facts/evolu/madeWhole.ts",
        "packages/dalbo/src/facts/evoluReader.ts",
        "packages/dalbo/src/facts/evoluStore.ts",
      ],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["node:sqlite"],
                message:
                  "dalbo opens SQLite one way: only src/facts/sqliteFile.ts imports node:sqlite, by openedSqlite (slice-033, Design 1)",
              },
              {
                group: ["**/v1/*"],
                message:
                  "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/dalbo/src/facts/migrating/*.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["@evolu/*"],
                message:
                  "Evolu stays behind its fence: only src/facts/evolu*.ts and src/facts/evolu/ import it (slice-003a2a, Design 8)",
              },
              {
                group: ["node:*"],
                message:
                  "the migration's classifier and review are pure, browser-ready: Node stays in readOld.ts, its one reader of a store, and layout/rebuild.ts (slice-003a2a, implementation 6)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/dalbo/src/facts/migrating/readOld.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["node:sqlite"],
                message:
                  "dalbo opens SQLite one way: only src/facts/sqliteFile.ts imports node:sqlite, by openedSqlite (slice-033, Design 1)",
              },
              {
                group: ["@evolu/*"],
                message:
                  "Evolu stays behind its fence: only src/facts/evolu*.ts and src/facts/evolu/ import it (slice-003a2a, Design 8)",
              },
            ],
          },
        ],
      },
    },
    {
      files: [
        "packages/dalbo/src/facts/sqliteFile.ts",
        "packages/dalbo/src/facts/storeHolding.contract.ts",
      ],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["@evolu/*"],
                message:
                  "Evolu stays behind its fence: only src/facts/evolu*.ts and src/facts/evolu/ import it (slice-003a2a, Design 8)",
              },
              {
                group: ["**/v1/*"],
                message:
                  "version 1's schemas are kept to read only: only the migration that rebuilds a version-1 store imports src/facts/v1 (slice-003a2a, chosen 11)",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/*/tests/**/*.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              {
                name: "node:fs",
                importNames: ["mkdtemp", "mkdtempSync"],
                message: TEMP_FOLDER_RULE,
              },
              {
                name: "node:fs/promises",
                importNames: ["mkdtemp", "mkdtempSync"],
                message: TEMP_FOLDER_RULE,
              },
              {
                name: "fs",
                importNames: ["mkdtemp", "mkdtempSync"],
                message: TEMP_FOLDER_RULE,
              },
              {
                name: "fs/promises",
                importNames: ["mkdtemp", "mkdtempSync"],
                message: TEMP_FOLDER_RULE,
              },
            ],
          },
        ],
      },
    },
    ...limitOverrides(workspacePackages(import.meta.dirname)),
  ],
});
