/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/packageBoundaryPlugin.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import type { Manifest } from "#src/codeSmells/rules/manifests.ts";
import {
  boundariesPluginBy,
  entryExportedInTestsWith,
  leavesPackage,
  stayInPackageWith,
} from "#src/plugins/packageBoundaryPlugin.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { AT, filesIn } from "#tests/helpers/sourceFiles.ts";

/**
 * The packages' boundary rule (src/plugins/packageBoundaryPlugin.ts), through oxlint's
 * own RuleTester on real TypeScript, and its decision on its own, with the package folders stood
 * in. And entry-exported-in-tests.
 */

const IDS = "/repo/packages/foundation/ids";
const IN_PACKAGE = `${IDS}/src/keys.ts`;
const OUTSIDE_EVERY_PACKAGE = "/elsewhere/keys.ts";
const manifestAt = manifestsOf({ "/repo": {}, [IDS]: {} });

describe("leavesPackage", () => {
  it.each([
    [IN_PACKAGE, "./brand", false],
    [IN_PACKAGE, "../tests/fixtures", false],
    [IN_PACKAGE, "@brute-force-games/identity", false],
    [IN_PACKAGE, "zod", false],
    [IN_PACKAGE, "../../identity/src/keys", true],
    [IN_PACKAGE, "../../../../tooling/scripts/x", true],
    [OUTSIDE_EVERY_PACKAGE, "../anywhere", false],
  ])("from %s, %s leaves its package: %s", (file, source, leaves) => {
    // Act
    const left = leavesPackage(file, source, manifestAt);

    // Assert
    expect(left).toBe(leaves);
  });
});

const STAY_IN_PACKAGE_ALLOWED: readonly Allowed[] = [
  {
    name: "a package's import",
    filename: IN_PACKAGE,
    code: 'import { z } from "zod";\nexport { z };',
  },
  {
    name: "an export of all from its own folder",
    filename: IN_PACKAGE,
    code: 'export * from "./brand";',
  },
  { name: "an export of its own", filename: IN_PACKAGE, code: "export const n = 1;" },
];

const STAY_IN_PACKAGE_REFUSED: readonly Refused[] = [
  {
    name: "an import",
    filename: IN_PACKAGE,
    code: 'import { x } from "../../identity/src/keys";\nexport { x };',
    errors: [{ message: /a relative path out of its package/u }],
  },
  {
    name: "a re-export",
    filename: IN_PACKAGE,
    code: 'export { y } from "../../../src/store/x";',
    errors: [{ message: /a relative path out of its package/u }],
  },
  {
    name: "an export of all",
    filename: IN_PACKAGE,
    code: 'export * from "../../room/src/index";',
    errors: [{ message: /a relative path out of its package/u }],
  },
  {
    name: "an import()",
    filename: IN_PACKAGE,
    code: 'export const load = (): Promise<unknown> => import("../../room/src/index");',
    errors: [{ message: /a relative path out of its package/u }],
  },
];

describe("stay-in-package", () => {
  it.each(named(STAY_IN_PACKAGE_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(stayInPackageWith(manifestAt), each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(STAY_IN_PACKAGE_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(stayInPackageWith(manifestAt), each);

    // Assert
    expect(problem).toBeNull();
  });
});

const FILES = filesIn(AT, {
  "src/published.ts": "export const published = 1;\nexport const internal = 2;\n",
  "src/index.ts": 'export { published } from "./published.ts";\n',
  "src/other.ts": "export const published = 99;\n",
  "tests/helper.ts": "export const published = 0;\n",
});
const testOnDisk = `${AT}/tests/toy.test.ts`;
const ruleOver = (json: Manifest["json"]) =>
  entryExportedInTestsWith(manifestsOf({ [AT]: json }), FILES);
const diskRule = ruleOver({ name: "@scope/toy", exports: { ".": "./src/index.ts" } });

describe("the plugin", () => {
  it("has the three rules, under its name", () => {
    // Act
    const { meta, rules } = boundariesPluginBy(manifestAt, FILES);

    // Assert
    expect(meta?.name).toBe("boundaries");
    expect(Object.keys(rules)).toStrictEqual([
      "stay-in-package",
      "entry-exported-in-tests",
      "no-pass-through-in-tests",
    ]);
  });
});

const ENTRY_ALLOWED: readonly Allowed[] = [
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
    code: 'import { published } from "@scope/toy";\nexport { published };',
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
    name: "a file outside every package",
    filename: "/elsewhere/tests/toy.test.ts",
    code: 'import { published } from "../src/published.ts";\nexport { published };',
  },
  {
    name: "a file outside tests/",
    filename: `${AT}/src/published.ts`,
    code: 'import { published } from "./published.ts";\nexport { published };',
  },
];

describe("entry-exported-in-tests, valid imports", () => {
  it.each(named(ENTRY_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(diskRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NO_EXPORTS_ALLOWED: readonly Allowed[] = [
  {
    name: "nothing to refuse when the package exports nothing",
    filename: testOnDisk,
    code: 'import { published } from "../src/published.ts";\nexport { published };',
  },
];

describe("entry-exported-in-tests, empty map", () => {
  it.each(named(NO_EXPORTS_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(ruleOver({}), each);

    // Assert
    expect(problem).toBeNull();
  });
});

const ENTRY_PATHS_REFUSED: readonly Refused[] = [
  {
    name: "a published name from a relative path into src",
    filename: testOnDisk,
    code: 'import { published } from "../src/published.ts";\nexport { published };',
    errors: [{ message: /through "@scope\/toy"/u }],
  },
  {
    name: "a published name from a re-exporter in the chain",
    filename: testOnDisk,
    code: 'import { published } from "../src/index.ts";\nexport { published };',
    errors: [{ message: /through "@scope\/toy"/u }],
  },
  {
    name: "a type-only import of a published name",
    filename: testOnDisk,
    code: 'import type { published } from "../src/published.ts";\nexport type { published };',
    errors: [{ message: /through "@scope\/toy"/u }],
  },
];

describe("entry-exported-in-tests, refused relative imports", () => {
  it.each(named(ENTRY_PATHS_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(diskRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const ENTRY_FORMS_REFUSED: readonly Refused[] = [
  {
    name: "only the published name among a mixed import",
    filename: testOnDisk,
    code: 'import { published, internal } from "../src/published.ts";\nexport { published, internal };',
    errors: [{ message: /"published".*@scope\/toy/u }],
  },
  {
    name: "a string-literal imported name",
    filename: testOnDisk,
    code: 'import { "published" as published } from "../src/published.ts";\nexport { published };',
    errors: [{ message: /through "@scope\/toy"/u }],
  },
  {
    name: "a default import beside a published name",
    filename: testOnDisk,
    code: 'import def, { published } from "../src/published.ts";\nexport { def, published };',
    errors: [{ message: /through "@scope\/toy"/u }],
  },
];

describe("entry-exported-in-tests, refused import forms", () => {
  it.each(named(ENTRY_FORMS_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(diskRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});
