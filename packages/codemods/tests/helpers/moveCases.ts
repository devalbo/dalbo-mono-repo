import type { Files, Source } from "./onFiles.ts";

/** What `move` is given inside one package, and what each file is after (slice-064b, Design 4). */

export interface MoveCase {
  readonly title: Source;
  readonly moves: readonly { readonly from: Source; readonly to: Source }[];
  readonly files: Files;
  /** Every file there is after, whole: one that moved is at its new place alone. */
  readonly after: Files;
}

const ONE = "export const one = 1;\n";

export const WITHIN: readonly MoveCase[] = [
  {
    title: "a file, and each import of it by where the two are after",
    moves: [{ from: "packages/a/src/deep/one.ts", to: "packages/a/src/one.ts" }],
    files: {
      "packages/a/src/deep/one.ts": ONE,
      "packages/a/src/deep/beside.ts":
        'import { one } from "./one.ts";\nexport const beside = one;\n',
      "packages/a/src/top.ts": 'import { one } from "#src/deep/one.ts";\nexport const top = one;\n',
      "packages/a/tests/one.test.ts":
        'import { one } from "#src/deep/one.ts";\nexport const tried = one;\n',
    },
    after: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/deep/beside.ts":
        'import { one } from "#src/one.ts";\nexport const beside = one;\n',
      "packages/a/src/top.ts": 'import { one } from "./one.ts";\nexport const top = one;\n',
      "packages/a/tests/one.test.ts":
        'import { one } from "#src/one.ts";\nexport const tried = one;\n',
    },
  },
  {
    title: "what the file itself imports",
    moves: [{ from: "packages/a/src/use.ts", to: "packages/a/src/deep/use.ts" }],
    files: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/deep/two.ts": "export const two = 2;\n",
      "packages/a/src/use.ts":
        'import { one } from "./one.ts";\nimport { two } from "#src/deep/two.ts";\nexport const use = one + two;\n',
    },
    after: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/deep/two.ts": "export const two = 2;\n",
      "packages/a/src/deep/use.ts":
        'import { one } from "#src/one.ts";\nimport { two } from "./two.ts";\nexport const use = one + two;\n',
    },
  },
  {
    title: "a folder: an import within it, one out of it, and one into it",
    moves: [{ from: "packages/a/src/old", to: "packages/a/src/new" }],
    files: {
      "packages/a/src/base.ts": "export const base = 0;\n",
      "packages/a/src/old/one.ts":
        'import { base } from "#src/base.ts";\nexport const one = base + 1;\n',
      "packages/a/src/old/two.ts": 'import { one } from "./one.ts";\nexport const two = one + 1;\n',
      "packages/a/src/old/in/three.ts":
        'import { two } from "#src/old/two.ts";\nexport const three = two + 1;\n',
      "packages/a/src/index.ts": 'export { three } from "#src/old/in/three.ts";\n',
    },
    after: {
      "packages/a/src/base.ts": "export const base = 0;\n",
      "packages/a/src/new/one.ts":
        'import { base } from "#src/base.ts";\nexport const one = base + 1;\n',
      "packages/a/src/new/two.ts": 'import { one } from "./one.ts";\nexport const two = one + 1;\n',
      "packages/a/src/new/in/three.ts":
        'import { two } from "#src/new/two.ts";\nexport const three = two + 1;\n',
      "packages/a/src/index.ts": 'export { three } from "#src/new/in/three.ts";\n',
    },
  },
  {
    title: "one of each way there is to import a file",
    moves: [{ from: "packages/a/src/one.ts", to: "packages/a/src/deep/one.ts" }],
    files: {
      "packages/a/src/one.ts":
        "export const one = 1;\nexport interface One {\n  readonly n: 1;\n}\n",
      "packages/a/src/every.ts":
        'import "./one.ts";\nimport type { One } from "./one.ts";\nimport * as all from "./one.ts";\nexport { one } from "./one.ts";\nexport * from "./one.ts";\nexport type Far = import("./one.ts").One;\nexport const later = () => import("./one.ts");\nexport const given: One = { n: all.one };\n',
    },
    after: {
      "packages/a/src/deep/one.ts":
        "export const one = 1;\nexport interface One {\n  readonly n: 1;\n}\n",
      "packages/a/src/every.ts":
        'import "#src/deep/one.ts";\nimport type { One } from "#src/deep/one.ts";\nimport * as all from "#src/deep/one.ts";\nexport { one } from "#src/deep/one.ts";\nexport * from "#src/deep/one.ts";\nexport type Far = import("#src/deep/one.ts").One;\nexport const later = () => import("#src/deep/one.ts");\nexport const given: One = { n: all.one };\n',
    },
  },
  {
    title: "two files that change places",
    moves: [
      { from: "packages/a/src/one.ts", to: "packages/a/src/two.ts" },
      { from: "packages/a/src/two.ts", to: "packages/a/src/one.ts" },
    ],
    files: {
      "packages/a/src/one.ts": ONE,
      "packages/a/src/two.ts": 'import { one } from "./one.ts";\nexport const two = one + 1;\n',
      "packages/a/src/use.ts": 'import { two } from "./two.ts";\nexport const use = two;\n',
    },
    after: {
      "packages/a/src/two.ts": ONE,
      "packages/a/src/one.ts": 'import { one } from "./two.ts";\nexport const two = one + 1;\n',
      "packages/a/src/use.ts": 'import { two } from "./one.ts";\nexport const use = two;\n',
    },
  },
];
