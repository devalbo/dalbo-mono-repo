/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/sourceSmells.test.ts at 7ce6e0de0. */
import {
  deepImportRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
} from "#src/codeSmells/rules/importSmells.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { smelly } from "#tests/helpers/smelly.ts";
import { describe, expect, it } from "vitest";

/** code-smells' rules on how a package's files import one another (src/codeSmells/rules/importSmells.ts). */

const DEEP_IMPORT_ALLOWED: readonly Allowed[] = [
  { name: "one folder up", code: 'import { a } from "../a.ts";' },
  { name: "a package", code: 'import { a } from "dalbo-a";' },
  { name: "an export of its own", code: "export const a = 1;" },
  { name: "an import by a name", code: "const a = import(path);" },
];

const DEEP_IMPORT_REFUSED: readonly Refused[] = [
  smelly("two folders up", 'import { a } from "../../a.ts";', 1),
  smelly("a re-export three up", 'export { a } from "../../../a.ts";', 1),
  smelly("an export of all", 'export * from "../../a.ts";', 1),
  smelly("an import()", 'const a = import("../../a.ts");', 1),
  smelly("a type's import()", 'type A = import("../../a.ts").A;', 1),
];

describe("deep-import", () => {
  it.each(named(DEEP_IMPORT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(deepImportRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(DEEP_IMPORT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(deepImportRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const PARENT_IMPORT_ALLOWED: readonly Allowed[] = [
  { name: "its own folder", code: 'import { a } from "./a.ts";' },
  { name: "its package's #src", code: 'import { a } from "#src/keys/a.ts";' },
  { name: "a package", code: 'import { a } from "dalbo-a";' },
  { name: "an import by a name", code: "const a = import(path);" },
];

const PARENT_IMPORT_REFUSED: readonly Refused[] = [
  smelly("one folder up", 'import { a } from "../a.ts";', 1),
  smelly("a re-export two up", 'export { a } from "../../a.ts";', 1),
  smelly("an export of all", 'export * from "../a.ts";', 1),
  smelly("an import()", 'const a = import("../a.ts");', 1),
  smelly("a type's import()", 'type A = import("../a.ts").A;', 1),
];

describe("parent-import", () => {
  it.each(named(PARENT_IMPORT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(parentImportRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(PARENT_IMPORT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(parentImportRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const SUBFOLDER_IMPORT_ALLOWED: readonly Allowed[] = [
  { name: "its own folder", code: 'import { a } from "./a.ts";' },
  { name: "its package's #src", code: 'import { a } from "#src/encoding/a.ts";' },
  { name: "a folder up, parent-import's", code: 'import { a } from "../a/b.ts";' },
  { name: "a package's subpath", code: 'import { a } from "dalbo-a/dev";' },
  { name: "an import by a name", code: "const a = import(path);" },
];

const SUBFOLDER_IMPORT_REFUSED: readonly Refused[] = [
  smelly("one folder down", 'import { a } from "./encoding/a.ts";', 1),
  smelly("a re-export two down", 'export { a } from "./a/b/c.ts";', 1),
  smelly("an export of all", 'export * from "./a/b.ts";', 1),
  smelly("an import()", 'const a = import("./a/b.ts");', 1),
  smelly("a type's import()", 'type A = import("./a/b.ts").A;', 1),
];

describe("subfolder-import", () => {
  it.each(named(SUBFOLDER_IMPORT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(subfolderImportRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(SUBFOLDER_IMPORT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(subfolderImportRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

/** Packages by their folders: one whose `exports` name an entry, and another by its conditions; and two that name none. */
const manifests = manifestsOf({
  "/r/entry": {
    exports: {
      ".": "./src/index.ts",
      "./kinds": { types: "./src/kinds.d.ts", default: "./src/kinds.ts" },
    },
  },
  "/r/none": { name: "none" },
  "/r/unreadable": null,
});

const STRAY_RE_EXPORT_ALLOWED: readonly Allowed[] = [
  {
    name: "the package's entry",
    code: 'export { a } from "./a.ts";',
    filename: "/r/entry/src/index.ts",
  },
  {
    name: "a subpath's condition",
    code: 'export * from "./a.ts";',
    filename: "/r/entry/src/kinds.ts",
  },
  {
    name: "an export of its own",
    code: "export const a = 1;",
    filename: "/r/entry/src/a.ts",
  },
  {
    name: "an export list of its own",
    code: "const a = 1;\nexport { a };",
    filename: "/r/entry/src/a.ts",
  },
];

const STRAY_RE_EXPORT_REFUSED: readonly Refused[] = [
  smelly("a folder's barrel", 'export { a } from "./a.ts";', 1, "/r/entry/src/b/index.ts"),
  smelly("an export of all", 'export * from "./a.ts";', 1, "/r/entry/src/c.ts"),
  smelly("a package with no exports", 'export * from "./a.ts";', 1, "/r/none/src/index.ts"),
  smelly("an unreadable package.json", 'export * from "./a.ts";', 1, "/r/unreadable/index.ts"),
  smelly("no package", 'export * from "./a.ts";', 1, "/elsewhere/a.ts"),
];

describe("stray-re-export", () => {
  it.each(named(STRAY_RE_EXPORT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(strayReExportRule(manifests), each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(STRAY_RE_EXPORT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(strayReExportRule(manifests), each);

    // Assert
    expect(problem).toBeNull();
  });
});
