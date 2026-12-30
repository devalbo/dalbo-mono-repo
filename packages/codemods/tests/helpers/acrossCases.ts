import type { MoveCase } from "./moveCases.ts";

/** What `move` is given to take from package `a` to package `c`, and what each file is after (slice-064b, Designs 4 and 5). */

const ONE = "export const one = 1;\n";
const USES_A = 'import { one } from "a";\nexport const far = one;\n';
const TAKEN = [{ from: "packages/a/src/one.ts", to: "packages/c/src/one.ts" }];

export const ACROSS: readonly MoveCase[] = [
  {
    title: "a file, given by its new package's entry to who's left behind",
    moves: TAKEN,
    files: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/use.ts": 'import { one } from "./one.ts";\nexport const use = one;\n',
      "packages/c/src/index.ts": "export const other = 0;\n",
    },
    after: {
      "packages/a/src/use.ts": 'import { one } from "c";\nexport const use = one;\n',
      "packages/c/src/one.ts": ONE,
      "packages/c/src/index.ts": 'export const other = 0;\nexport { one } from "./one.ts";\n',
    },
  },
  {
    title: "a file that a third package takes from the old one, which still gives it",
    moves: TAKEN,
    files: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/index.ts": 'export { one } from "./one.ts";\n',
      "packages/b/src/far.ts": USES_A,
      "packages/c/src/index.ts": "export const other = 0;\n",
    },
    after: {
      "packages/a/src/index.ts": 'export { one } from "c";\n',
      "packages/b/src/far.ts": USES_A,
      "packages/c/src/one.ts": ONE,
      "packages/c/src/index.ts": 'export const other = 0;\nexport { one } from "./one.ts";\n',
    },
  },
  {
    title: "a file with its test, which takes it by the package's name",
    moves: [...TAKEN, { from: "packages/a/tests/one.test.ts", to: "packages/c/tests/one.test.ts" }],
    files: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/index.ts": 'export { one } from "./one.ts";\n',
      "packages/a/tests/one.test.ts": USES_A,
      "packages/c/src/index.ts": "export const other = 0;\n",
    },
    after: {
      "packages/a/src/index.ts": 'export { one } from "c";\n',
      "packages/c/src/one.ts": ONE,
      "packages/c/src/index.ts": 'export const other = 0;\nexport { one } from "./one.ts";\n',
      "packages/c/tests/one.test.ts": 'import { one } from "c";\nexport const far = one;\n',
    },
  },
  {
    title: "a file that one of the new package took by the old one's name",
    moves: TAKEN,
    files: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/index.ts": 'export { one } from "./one.ts";\nexport const kept = 0;\n',
      "packages/c/src/far.ts": 'import { kept, one } from "a";\nexport const far = one + kept;\n',
      "packages/c/src/index.ts": 'export { one } from "a";\n',
    },
    after: {
      "packages/a/src/index.ts": 'export { one } from "c";\nexport const kept = 0;\n',
      "packages/c/src/one.ts": ONE,
      "packages/c/src/far.ts":
        'import { kept } from "a";\nimport { one } from "./one.ts";\nexport const far = one + kept;\n',
      "packages/c/src/index.ts": 'export { one } from "./one.ts";\n',
    },
  },
  {
    title: "two files that use each other, and an import for types alone, which stays so",
    moves: [
      { from: "packages/a/src/one.ts", to: "packages/c/src/one.ts" },
      { from: "packages/a/src/two.ts", to: "packages/c/src/deep/two.ts" },
    ],
    files: {
      "packages/a/src/one.ts":
        'import type { Two } from "./two.ts";\nexport interface One {\n  readonly two: Two | null;\n}\n',
      "packages/a/src/two.ts":
        'import type { One } from "./one.ts";\nexport interface Two {\n  readonly one: One | null;\n}\n',
      "packages/a/src/use.ts":
        'import type { One } from "./one.ts";\nexport const use: One = { two: null };\n',
      "packages/c/src/index.ts": "export const other = 0;\n",
    },
    after: {
      "packages/a/src/use.ts":
        'import type { One } from "c";\nexport const use: One = { two: null };\n',
      "packages/c/src/one.ts":
        'import type { Two } from "#src/deep/two.ts";\nexport interface One {\n  readonly two: Two | null;\n}\n',
      "packages/c/src/deep/two.ts":
        'import type { One } from "#src/one.ts";\nexport interface Two {\n  readonly one: One | null;\n}\n',
      "packages/c/src/index.ts": 'export const other = 0;\nexport type { One } from "./one.ts";\n',
    },
  },
];
