import type { Words } from "#tests/helpers/written.ts";

/** Each way a file can use a package, and what it's found to be (slice-063, Design 3): cl-rv1's nine (823) among them. */

type Is = "used" | "passed-on" | "worked-out" | "leaves-its-package";
/** What's written on a file's one line, and what each use on it is found as. */
export type Way = readonly [text: Words, found: readonly Is[]];

/** By the package's name, or a string that has it. */
export const BY_NAME: readonly Way[] = [
  ['import { a } from "dalbo-store-json";', ["used"]],
  ['import "dalbo-store-json";', ["used"]],
  ['import type { A } from "dalbo-store-json";', ["used"]],
  ['import { type A } from "dalbo-store-json";', ["used"]],
  ['import { a } from "dalbo-store-json/shared-test";', ["used"]],
  ['await import("dalbo-store-json");', ["used"]],
  ["await import(`dalbo-store-json`);", ["used"]],
  ['type A = import("dalbo-store-json").A;', ["used"]],
  ['type A = typeof import("dalbo-store-json");', ["used"]],
  ['import a = require("dalbo-store-json");', ["used"]],
  ['/// <reference types="dalbo-store-json" />', ["used"]],
  ['const a = require("dalbo-store-json");', ["used"]],
  ['import.meta.resolve("dalbo-store-json");', ["used"]],
  ['declare module "dalbo-store-json" {}', ["used"]],
  ['const a = "dalbo-store-json/src/index.ts";', ["used"]],
  ['const a = "node_modules/dalbo-store-json/src/index.ts";', ["used"]],
  [`const a = \`\${b}/node_modules/dalbo-store-json/src/index.ts\`;`, ["used"]],
  [String.raw`const a = "dalbo-store-\x6ason";`, ["used"]],
  ['import { a } from "./node_modules/dalbo-store-json/src/index.ts";', ["used"]],
  [
    'import { a } from "../../node_modules/dalbo-facts/../dalbo-store-json/src/index.ts";',
    ["used"],
  ],
  ['import { a } from "../../node_modules/dalbo-store%2djson/src/index.ts";', ["used"]],
  ['import { a } from "../../node_modules/Dalbo-Store-JSON/src/index.ts";', ["used"]],
  ['import { a } from "dalbo-facts/../dalbo-store-json";', ["used"]],
  ['export { a } from "dalbo-store-json";', ["passed-on"]],
  ['export * from "dalbo-store-json";', ["passed-on"]],
  ['export type { A } from "dalbo-store-json";', ["passed-on"]],
  ['import { a } from "dalbo-store-json"; export { a };', ["used", "passed-on"]],
  ['export { b as c }; import { a as b } from "dalbo-store-json";', ["used", "passed-on"]],
  ['import type { A } from "dalbo-store-json"; export type { A };', ["used", "passed-on"]],
  ['import * as a from "dalbo-store-json"; export { a };', ["used", "passed-on"]],
  ['import a from "dalbo-store-json"; export { a };', ["used", "passed-on"]],
  ['import { a } from "dalbo-store-json"; const b = a; export { b };', ["used"]],
];

/** What can't be told: a name worked out, or a path out of the package. */
export const NOT_TOLD: readonly Way[] = [
  ["await import(a);", ["worked-out"]],
  [`await import(\`\${a}\`);`, ["worked-out"]],
  ['await import("dalbo-store" + "-json");', ["worked-out"]],
  ["require(a);", ["worked-out"]],
  ['import { createRequire } from "node:module";', ["worked-out"]],
  ['import { createRequire as a } from "node:module";', ["worked-out"]],
  ['import * as a from "node:module";', ["worked-out"]],
  ['import a from "module";', ["worked-out"]],
  ['import { register } from "node:module";', ["worked-out"]],
  ['export { createRequire } from "node:module";', ["worked-out"]],
  ['const a = await import("node:module");', ["worked-out"]],
  ['const { createRequire } = await import("node:module");', ["worked-out", "worked-out"]],
  ["const { createRequire: a } = b;", ["worked-out"]],
  ['const { "createRequire": a } = b;', ["worked-out"]],
  ['process.getBuiltinModule("node:module");', ["worked-out"]],
  ["const { getBuiltinModule } = process;", ["worked-out"]],
  ["a.createRequire(b);", ["worked-out"]],
  ['a["createRequire"](b);', ["worked-out"]],
  ['a.createRequire(b)("dalbo-store-json");', ["worked-out", "used"]],
  ['import { a } from "../../../../store-sqlite/src/index.ts";', ["leaves-its-package"]],
  ['type A = import("../../../../store-sqlite/src/index.ts").A;', ["leaves-its-package"]],
  ['/// <reference path="../../../../store-sqlite/src/index.ts" />', ["leaves-its-package"]],
  ['import a = require("../../../../store-sqlite/src/index.ts");', ["leaves-its-package"]],
  ['await import("../../../../store-sqlite/src/index.ts");', ["leaves-its-package"]],
  ['require("../../../../store-sqlite/src/index.ts");', ["leaves-its-package"]],
  ['export * from "../../../../store-sqlite/src/index.ts";', ["leaves-its-package"]],
  ['import "../../../dalbo-other/a.ts";', ["leaves-its-package"]],
  ['import "../../../%2e%2e/store-sqlite/src/index.ts";', ["leaves-its-package"]],
  ['import "/packages/store-sqlite/src/index.ts";', ["leaves-its-package"]],
  ['import "file:///packages/store-sqlite/src/index.ts";', ["leaves-its-package"]],
];

/** No use of a package that's looked at. */
export const LET_BY: readonly Way[] = [
  ['import { a } from "node:fs";', []],
  ['import { enableCompileCache, getCompileCacheDir } from "node:module";', []],
  ['import type { getCompileCacheDir } from "node:module";', []],
  ['import { a } from "../../node_modules/zod/index.js";', []],
  ["const { a, [b]: c } = d;", []],
  ['import { z } from "zod";', []],
  ['import { a } from "#src/commands/b.ts";', []],
  ['import { a } from "../commands/b.ts";', []],
  ['import { a } from "../../tests/b.ts";', []],
  ['import { a } from "dalbo-store-jsonl";', []],
  ['const a = "dalbo-store-migrating";', []],
  ['const a = "use dalbo-store-json, by name";', []],
  ["// dalbo-store-json", []],
  ['// <reference types="dalbo-store-json" />', []],
  ['/// <reference lib="es2023" />', []],
  ["export const a = 1;", []],
  ["export {};", []],
  ["require();", []],
];
