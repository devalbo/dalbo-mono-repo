import type { MoveCase } from "./moveCases.ts";
import type { Files, Source } from "./onFiles.ts";

/** What a file that moves takes from a package by its name, and from where it's had after (slice-064b, Design 6). */

export interface EntryCase {
  readonly title: Source;
  readonly moves: MoveCase["moves"];
  readonly files: Files;
  /** The file that's read after, and what it has. */
  readonly at: Source;
  readonly text: Source;
}

const ONE = "export const one = 1;\n";
const FILE = "packages/a/src/one.ts";
const INDEX = "packages/a/src/index.ts";
const GIVEN = 'export { one } from "./one.ts";\n';
const wholeOf = (from: Source): Source =>
  `import * as all from "${from}";\nexport const use = all.one;\n`;
const taking = (from: Source): Source =>
  `import { one } from "${from}";\nexport const use = one;\n`;

export const BY_ENTRY: readonly EntryCase[] = [
  {
    title: "a third package's whole, by its name still",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/c/src/use.ts" }],
    files: { [FILE]: ONE, [INDEX]: GIVEN, "packages/b/src/use.ts": wholeOf("a") },
    at: "packages/c/src/use.ts",
    text: wholeOf("a"),
  },
  {
    title: "a package's whole, in a test that comes to be its own",
    moves: [{ from: "packages/b/tests/use.ts", to: "packages/a/tests/use.ts" }],
    files: { [FILE]: ONE, [INDEX]: GIVEN, "packages/b/tests/use.ts": wholeOf("a") },
    at: "packages/a/tests/use.ts",
    text: wholeOf("a"),
  },
  {
    title: "what an index has of its own, once it's in that package",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/a/src/use.ts" }],
    files: { [INDEX]: ONE, "packages/b/src/use.ts": taking("a") },
    at: "packages/a/src/use.ts",
    text: taking("./index.ts"),
  },
  {
    title: "what an index gives by a name that its file has something else by",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/a/src/use.ts" }],
    files: {
      [FILE]: "export const one = 1;\nexport const two = 2;\n",
      [INDEX]: 'export { two as one } from "./one.ts";\n',
      "packages/b/src/use.ts": taking("a"),
    },
    at: "packages/a/src/use.ts",
    text: taking("./index.ts"),
  },
  {
    title: "a test and what it tries, to two packages",
    moves: [
      { from: "packages/a/tests/use.ts", to: "packages/b/tests/use.ts" },
      { from: FILE, to: "packages/c/src/one.ts" },
    ],
    files: { [FILE]: ONE, [INDEX]: GIVEN, "packages/a/tests/use.ts": taking("a") },
    at: "packages/b/tests/use.ts",
    text: taking("c"),
  },
  {
    title: "a package it's in no nearer to, where it moves within its own",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/b/src/deep/use.ts" }],
    files: {
      "node_modules/tidy/package.json": JSON.stringify({ name: "tidy", types: "index.d.ts" }),
      "node_modules/tidy/index.d.ts": "export declare const one: number;\n",
      "packages/b/src/use.ts": taking("tidy"),
    },
    at: "packages/b/src/deep/use.ts",
    text: taking("tidy"),
  },
  {
    title: "a name that an index gives of a file in no package, from the index still",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/a/src/use.ts" }],
    files: {
      "shared.ts": ONE,
      [INDEX]: 'export { one } from "../../../shared.ts";\n',
      "packages/b/src/use.ts": taking("a"),
    },
    at: "packages/a/src/use.ts",
    text: taking("./index.ts"),
  },
  {
    title: "a file that was in no package, by who used it there",
    moves: [{ from: "shared.ts", to: "packages/a/src/shared.ts" }],
    files: { "shared.ts": ONE, "packages/a/src/use.ts": taking("../../../shared.ts") },
    at: "packages/a/src/use.ts",
    text: taking("./shared.ts"),
  },
  {
    title:
      "one name of a package's index and one of its shared-test, in a test that comes to be its own",
    moves: [{ from: "packages/b/tests/use.ts", to: "packages/a/tests/use.ts" }],
    files: {
      [FILE]: ONE,
      [INDEX]: GIVEN,
      "packages/a/package.json": JSON.stringify({
        name: "a",
        type: "module",
        exports: { ".": "./src/index.ts", "./shared-test": "./shared-test/index.ts" },
      }),
      "packages/a/shared-test/made.ts": "export const made = 2;\n",
      "packages/a/shared-test/index.ts": 'export { made } from "./made.ts";\n',
      "packages/b/tests/use.ts":
        'import { one } from "a";\nimport { made } from "a/shared-test";\nexport const use = one + made;\n',
    },
    at: "packages/a/tests/use.ts",
    text: 'import { one } from "a";\nimport { made } from "#shared-test/made.ts";\nexport const use = one + made;\n',
  },
];
