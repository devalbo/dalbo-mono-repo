/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/sourceSmells.test.ts at 7ce6e0de0. */
import {
  deepImportRule,
  folderReachRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
} from "#src/codeSmells/rules/importSmells.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { smelly, tester } from "#tests/helpers/ruleTester.ts";

/** code-smells' rules on how a package's files import one another (src/codeSmells/rules/importSmells.ts). */

tester.run("deep-import", deepImportRule, {
  valid: [
    { name: "one folder up", code: 'import { a } from "../a.ts";' },
    { name: "a package", code: 'import { a } from "dalbo-a";' },
    { name: "an export of its own", code: "export const a = 1;" },
    { name: "an import by a name", code: "const a = import(path);" },
  ],
  invalid: [
    smelly("two folders up", 'import { a } from "../../a.ts";', 1),
    smelly("a re-export three up", 'export { a } from "../../../a.ts";', 1),
    smelly("an export of all", 'export * from "../../a.ts";', 1),
    smelly("an import()", 'const a = import("../../a.ts");', 1),
  ],
});

tester.run("folder-reach", folderReachRule, {
  valid: [
    {
      name: "files of its own folder",
      code: 'import { a } from "./a.ts";\nimport { b } from "./b.ts";',
    },
    {
      name: "one file each of two folders",
      code: 'import { a } from "./x/a.ts";\nimport { b } from "./y/b.ts";',
    },
    {
      name: "one file of a folder, twice",
      code: 'import { a } from "./x/a.ts";\nimport type { A } from "./x/a.ts";',
    },
    {
      name: "packages and names",
      code: 'import { a } from "a/x.ts";\nimport { b } from "a/y.ts";\nconst c = import(path);',
    },
    {
      name: "a folder's entry re-exporting its files",
      code: 'export { a } from "./x/a.ts";\nexport { b } from "./x/b.ts";',
    },
  ],
  invalid: [
    smelly(
      "two files of a sibling folder",
      'import { a } from "./game/a.ts";\nimport { b } from "./game/b.ts";\nimport { c } from "./c.ts";',
      2,
    ),
    smelly(
      "two files of the folder above, one by import()",
      'import { a } from "../a.ts";\nconst b = import("../b.ts");',
      2,
    ),
  ],
});

tester.run("parent-import", parentImportRule, {
  valid: [
    { name: "its own folder", code: 'import { a } from "./a.ts";' },
    { name: "its package's #src", code: 'import { a } from "#src/keys/a.ts";' },
    { name: "a package", code: 'import { a } from "dalbo-a";' },
    { name: "an import by a name", code: "const a = import(path);" },
  ],
  invalid: [
    smelly("one folder up", 'import { a } from "../a.ts";', 1),
    smelly("a re-export two up", 'export { a } from "../../a.ts";', 1),
    smelly("an export of all", 'export * from "../a.ts";', 1),
    smelly("an import()", 'const a = import("../a.ts");', 1),
  ],
});

tester.run("subfolder-import", subfolderImportRule, {
  valid: [
    { name: "its own folder", code: 'import { a } from "./a.ts";' },
    { name: "its package's #src", code: 'import { a } from "#src/encoding/a.ts";' },
    { name: "a folder up, parent-import's", code: 'import { a } from "../a/b.ts";' },
    { name: "a package's subpath", code: 'import { a } from "dalbo-a/dev";' },
    { name: "an import by a name", code: "const a = import(path);" },
  ],
  invalid: [
    smelly("one folder down", 'import { a } from "./encoding/a.ts";', 1),
    smelly("a re-export two down", 'export { a } from "./a/b/c.ts";', 1),
    smelly("an export of all", 'export * from "./a/b.ts";', 1),
    smelly("an import()", 'const a = import("./a/b.ts");', 1),
  ],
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

tester.run("stray-re-export", strayReExportRule(manifests), {
  valid: [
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
  ],
  invalid: [
    smelly("a folder's barrel", 'export { a } from "./a.ts";', 1, "/r/entry/src/b/index.ts"),
    smelly("an export of all", 'export * from "./a.ts";', 1, "/r/entry/src/c.ts"),
    smelly("a package with no exports", 'export * from "./a.ts";', 1, "/r/none/src/index.ts"),
    smelly("an unreadable package.json", 'export * from "./a.ts";', 1, "/r/unreadable/index.ts"),
    smelly("no package", 'export * from "./a.ts";', 1, "/elsewhere/a.ts"),
  ],
});
