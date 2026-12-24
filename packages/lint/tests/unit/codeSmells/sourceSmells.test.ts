/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/sourceSmells.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Context } from "@oxlint/plugins";
import { RuleTester } from "oxlint/plugins-dev";
import {
  deepImportRule,
  defaultExportRule,
  folderReachRule,
  handNarrowingRule,
  letRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
} from "#src/ratchets/codeSmells/sourceSmells.ts";

/**
 * code-smells' rules on code (src/ratchets/codeSmells/sourceSmells.ts): a `let`, a hand narrowing,
 * an import two or more folders up, the imports of a file taking two or more files of one other
 * folder; and, for slice-307, an import leaving its folder by `../`, a re-export outside the
 * package's entries, and a default export outside a tool's files.
 */

/** A path on disk, and a file's text, as oxlint gives a rule them. */
type SourceFile = Context["filename"];
type SourceText = Context["sourceCode"]["text"];

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

/** A case reporting `sites` sites, in the file at `filename` when given. */
const smelly = (name: string, source: string, sites: number, filename?: SourceFile) => ({
  name,
  code: source,
  errors: Array.from({ length: sites }, () => ({ message: /./u })),
  ...(filename === undefined ? {} : { filename }),
});

tester.run("let", letRule, {
  valid: [{ name: "a const", code: "const x = 1;" }],
  invalid: [
    smelly("a let", "let x = 1;", 1),
    smelly("a loop's let", "for (let i = 0; i < 2; i += 1) {}", 1),
  ],
});

tester.run("hand-narrowing", handNarrowingRule, {
  valid: [
    { name: "typeof another type", code: 'const s = typeof x === "string";' },
    { name: "typeof against a name", code: "const s = typeof x === kind;" },
    { name: "an ordering", code: 'const s = typeof x > "object";' },
    { name: "two words", code: 'const s = "object" === "object";' },
    { name: "a key in a name", code: "const s = key in x;" },
    { name: "a number in a list", code: "const s = 0 in x;" },
    { name: "a sum", code: "const s = a + b;" },
  ],
  invalid: [
    smelly("typeof x === object", 'const s = typeof x === "object";', 1),
    smelly("object !== typeof x", 'const s = "object" !== typeof x;', 1),
    smelly("a key written out", 'const s = "kind" in x;', 1),
  ],
});

tester.run("deep-import", deepImportRule, {
  valid: [
    { name: "one folder up", code: 'import { a } from "../a.ts";' },
    { name: "a package", code: 'import { a } from "@brute-force-games/a";' },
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
    { name: "a package", code: 'import { a } from "@brute-force-games/a";' },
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
    { name: "a package's subpath", code: 'import { a } from "@brute-force-games/a/dev";' },
    { name: "an import by a name", code: "const a = import(path);" },
  ],
  invalid: [
    smelly("one folder down", 'import { a } from "./encoding/a.ts";', 1),
    smelly("a re-export two down", 'export { a } from "./a/b/c.ts";', 1),
    smelly("an export of all", 'export * from "./a/b.ts";', 1),
    smelly("an import()", 'const a = import("./a/b.ts");', 1),
  ],
});

/** A package at a folder of its own, its package.json `manifest`. */
const packageOf = (manifest: SourceText): SourceFile => {
  const folder = mkdtempSync(join(tmpdir(), "bfg-stray-re-export-"));
  mkdirSync(join(folder, "src"));
  writeFileSync(join(folder, "package.json"), manifest);
  return folder;
};

/** A package whose `exports` name `src/index.ts`, and `src/kinds.ts` by its conditions. */
const ENTRY = packageOf(
  JSON.stringify({
    name: "@t/entry",
    exports: {
      ".": "./src/index.ts",
      "./kinds": { types: "./src/kinds.d.ts", default: "./src/kinds.ts" },
    },
  }),
);
const NO_EXPORTS = packageOf(JSON.stringify({ name: "@t/none" }));
const UNREADABLE = packageOf("{");
const OUTSIDE_PACKAGES = join(tmpdir(), "bfg-no-package", "a.ts");

tester.run("stray-re-export", strayReExportRule, {
  valid: [
    {
      name: "the package's entry",
      code: 'export { a } from "./a.ts";',
      filename: join(ENTRY, "src", "index.ts"),
    },
    {
      name: "a subpath's condition",
      code: 'export * from "./a.ts";',
      filename: join(ENTRY, "src", "kinds.ts"),
    },
    {
      name: "an export of its own",
      code: "export const a = 1;",
      filename: join(ENTRY, "src", "a.ts"),
    },
    {
      name: "an export list of its own",
      code: "const a = 1;\nexport { a };",
      filename: join(ENTRY, "src", "a.ts"),
    },
  ],
  invalid: [
    smelly(
      "a folder's barrel",
      'export { a } from "./a.ts";',
      1,
      join(ENTRY, "src", "b", "index.ts"),
    ),
    smelly("an export of all", 'export * from "./a.ts";', 1, join(ENTRY, "src", "c.ts")),
    smelly(
      "a package with no exports",
      'export * from "./a.ts";',
      1,
      join(NO_EXPORTS, "src", "index.ts"),
    ),
    smelly(
      "an unreadable package.json",
      'export * from "./a.ts";',
      1,
      join(UNREADABLE, "index.ts"),
    ),
    smelly("no package", 'export * from "./a.ts";', 1, OUTSIDE_PACKAGES),
  ],
});

tester.run("default-export", defaultExportRule, {
  valid: [
    { name: "a named export", code: "export const a = 1;" },
    { name: "an export renamed", code: "const a = 1;\nexport { a as b };" },
    { name: "a re-export", code: 'export { a } from "./a.ts";' },
    { name: "a story", code: "export default {};", filename: "/p/stories/Card.stories.tsx" },
    { name: "a tool's config", code: "export default {};", filename: "/p/vite.config.ts" },
    { name: "a Vitest config", code: "export default {};", filename: "/p/checks/sets.vitest.ts" },
    {
      name: "a CSS module's types",
      code: "export default {};",
      filename: "/p/src/a.module.d.css.ts",
    },
    { name: "an oxlint plugin", code: "export default {};", filename: "/p/src/lint/flowPlugin.ts" },
    {
      name: "a Vitest config by its folder's name",
      code: "export default {};",
      filename: "/p/tests/vitest.gate.ts",
    },
    { name: "a config named so", code: "export default {};", filename: "/p/fixtures/domConfig.ts" },
    { name: "ambient declarations", code: "export default {};", filename: "/p/cssModules.d.ts" },
    { name: "knip's", code: "export default {};", filename: "/p/knip.ts" },
    { name: "Storybook's", code: "export default {};", filename: "/p/.storybook/main.ts" },
  ],
  invalid: [
    smelly("export default", "export default 1;", 1, "/p/src/a.ts"),
    smelly("as default", "const a = 1;\nexport { a as default };", 1, "/p/src/a.ts"),
    smelly("as a quoted default", 'const a = 1;\nexport { a as "default" };', 1, "/p/src/a.ts"),
    smelly("a re-export as default", 'export { a as default } from "./a.ts";', 1, "/p/src/a.ts"),
  ],
});
