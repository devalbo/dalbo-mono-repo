/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/packageBoundaryPlugin.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { join } from "node:path";
import { RuleTester } from "oxlint/plugins-dev";
import { describe, expect, it } from "vitest";
import type { EntryExport, EntryExportMap } from "#src/lint/entries/entryExports.ts";
import {
  entryExportedInTestsWith,
  leavesPackage,
  stayInPackage,
  stayInPackageWith,
} from "#src/lint/packageBoundaryPlugin.ts";
import type { IsPackageFolder } from "#src/packageFolders.ts";
import { folderWith } from "#tests/folderWith.ts";

/**
 * The packages' boundary rule (src/lint/packageBoundaryPlugin.ts; decision 0028), through oxlint's
 * own RuleTester on real TypeScript, and its decision on its own, with the package folders stood
 * in. And entry-exported-in-tests (slice-134b).
 */

const IDS = "/repo/packages/foundation/ids";
const IN_PACKAGE = `${IDS}/src/keys.ts`;
const OUTSIDE_EVERY_PACKAGE = "/elsewhere/keys.ts";
const PACKAGE_FOLDERS: ReadonlySet<string> = new Set(["/repo", IDS]);
const isPackageFolder: IsPackageFolder = (folder) => PACKAGE_FOLDERS.has(folder);

describe("leavesPackage", () => {
  it.each<[string, string, boolean]>([
    [IN_PACKAGE, "./brand", false],
    [IN_PACKAGE, "../tests/fixtures", false],
    [IN_PACKAGE, "@brute-force-games/identity", false],
    [IN_PACKAGE, "zod", false],
    [IN_PACKAGE, "../../identity/src/keys", true],
    [IN_PACKAGE, "../../../../tooling/scripts/x", true],
    [OUTSIDE_EVERY_PACKAGE, "../anywhere", false],
  ])("from %s, %s leaves its package: %s", (file, source, leaves) => {
    // Act
    const left = leavesPackage(file, source, isPackageFolder);

    // Assert
    expect(left).toBe(leaves);
  });
});

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("stay-in-package", stayInPackageWith(isPackageFolder), {
  valid: [
    { filename: IN_PACKAGE, code: 'import { z } from "zod";\nexport { z };' },
    { filename: IN_PACKAGE, code: 'export * from "./brand";' },
    { filename: IN_PACKAGE, code: "export const n = 1;" },
  ],
  invalid: [
    {
      filename: IN_PACKAGE,
      code: 'import { x } from "../../identity/src/keys";\nexport { x };',
      errors: [{ message: /a relative path out of its package/u }],
    },
    {
      filename: IN_PACKAGE,
      code: 'export { y } from "../../../src/store/x";',
      errors: [{ message: /a relative path out of its package/u }],
    },
    {
      filename: IN_PACKAGE,
      code: 'export * from "../../room/src/index";',
      errors: [{ message: /a relative path out of its package/u }],
    },
    {
      filename: IN_PACKAGE,
      code: 'export const load = (): Promise<unknown> => import("../../room/src/index");',
      errors: [{ message: /a relative path out of its package/u }],
    },
  ],
});

describe("the plugin's own rule", () => {
  // Arrange: a real package folder, so the rule finds its package.json on disk.
  const repo = folderWith({
    "package.json": "{}",
    "packages/foundation/ids/package.json": "{}",
  });
  const inIds = join(repo, "packages/foundation/ids/src/keys.ts");

  tester.run("stay-in-package, on disk", stayInPackage, {
    valid: [{ filename: inIds, code: 'export * from "./brand";' }],
    invalid: [
      {
        filename: inIds,
        code: 'export * from "../../identity/src/keys";',
        errors: [{ message: /a relative path out of its package/u }],
      },
    ],
  });
});

const entryExportedCases = () => {
  const onDisk = folderWith({
    "src/published.ts": "export const published = 1;\nexport const internal = 2;\n",
    "src/index.ts": 'export { published } from "./published.ts";\n',
    "src/other.ts": "export const published = 99;\n",
    "tests/helper.ts": "export const published = 0;\n",
  });
  const testOnDisk = join(onDisk, "tests/toy.test.ts");
  const diskFolders: ReadonlySet<string> = new Set([onDisk]);
  const diskIsPackage: IsPackageFolder = (folder) => diskFolders.has(folder);
  const publishedFiles = new Set([join(onDisk, "src/index.ts"), join(onDisk, "src/published.ts")]);
  const diskExported: EntryExportMap = new Map<string, EntryExport>([
    ["published", { specifier: "@brute-force-games/toy", files: publishedFiles }],
  ]);
  const diskRule = entryExportedInTestsWith(diskIsPackage, (folder) =>
    folder === onDisk ? diskExported : new Map(),
  );
  const emptyRule = entryExportedInTestsWith(diskIsPackage, () => new Map());
  return { onDisk, testOnDisk, diskRule, emptyRule };
};

describe("entry-exported-in-tests, valid imports", () => {
  const { onDisk, testOnDisk, diskRule } = entryExportedCases();
  tester.run("entry-exported-in-tests valid", diskRule, {
    valid: [
      {
        name: "an internal name, still from src",
        filename: testOnDisk,
        code: 'import { internal } from "../src/published.ts";\nexport { internal };',
      },
      {
        name: "the same name from a file outside the export chain",
        filename: testOnDisk,
        code: 'import { published } from "../src/other.ts";\nexport { published };',
      },
      {
        name: "already through the package entry",
        filename: testOnDisk,
        code: 'import { published } from "@brute-force-games/toy";\nexport { published };',
      },
      {
        name: "a side-effect import",
        filename: testOnDisk,
        code: 'import "../src/published.ts";\nexport const n = 1;',
      },
      {
        name: "a relative import that doesn't resolve on disk",
        filename: testOnDisk,
        code: 'import { published } from "../src/missing.ts";\nexport { published };',
      },
      {
        name: "a relative import that resolves outside src",
        filename: testOnDisk,
        code: 'import { published } from "../tests/helper.ts";\nexport { published };',
      },
      {
        name: "a file outside tests/",
        filename: join(onDisk, "src/published.ts"),
        code: 'import { published } from "./published.ts";\nexport { published };',
      },
    ],
    invalid: [],
  });
});

describe("entry-exported-in-tests, empty map", () => {
  const { testOnDisk, emptyRule } = entryExportedCases();
  tester.run("entry-exported-in-tests with no exports map", emptyRule, {
    valid: [
      {
        name: "nothing to refuse when the package exports nothing",
        filename: testOnDisk,
        code: 'import { published } from "../src/published.ts";\nexport { published };',
      },
    ],
    invalid: [],
  });
});

describe("entry-exported-in-tests, refused relative imports", () => {
  const { testOnDisk, diskRule } = entryExportedCases();
  tester.run("entry-exported-in-tests invalid paths", diskRule, {
    valid: [],
    invalid: [
      {
        name: "a published name from a relative path into src",
        filename: testOnDisk,
        code: 'import { published } from "../src/published.ts";\nexport { published };',
        errors: [{ message: /through "@brute-force-games\/toy"/u }],
      },
      {
        name: "a published name from a re-exporter in the chain",
        filename: testOnDisk,
        code: 'import { published } from "../src/index.ts";\nexport { published };',
        errors: [{ message: /through "@brute-force-games\/toy"/u }],
      },
      {
        name: "a type-only import of a published name",
        filename: testOnDisk,
        code: 'import type { published } from "../src/published.ts";\nexport type { published };',
        errors: [{ message: /through "@brute-force-games\/toy"/u }],
      },
    ],
  });
});

describe("entry-exported-in-tests, refused import forms", () => {
  const { testOnDisk, diskRule } = entryExportedCases();
  tester.run("entry-exported-in-tests invalid forms", diskRule, {
    valid: [],
    invalid: [
      {
        name: "only the published name among a mixed import",
        filename: testOnDisk,
        code: 'import { published, internal } from "../src/published.ts";\nexport { published, internal };',
        errors: [{ message: /"published".*@brute-force-games\/toy/u }],
      },
      {
        name: "a string-literal imported name",
        filename: testOnDisk,
        code: 'import { "published" as published } from "../src/published.ts";\nexport { published };',
        errors: [{ message: /through "@brute-force-games\/toy"/u }],
      },
      {
        name: "a default import beside a published name",
        filename: testOnDisk,
        code: 'import def, { published } from "../src/published.ts";\nexport { def, published };',
        errors: [{ message: /through "@brute-force-games\/toy"/u }],
      },
    ],
  });
});
