import { describe, expect, it } from "vitest";
import { codemodAskedSchema } from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

/** required-parameter: a default dropped, and given at each call that left it out (slice-064a, Design 9). */

type Row = readonly [what: Text, source: Text, made: Text];

const FILE = "packages/one/a/f.ts";
const USE = "packages/one/b/use.ts";

/** Both files after a run under `under` that writes. */
const swept = async (under: Text, source: Text, use: Text) => {
  const repo = madeRepo(
    [
      [FILE, source],
      [USE, use],
    ],
    [],
  );
  const asked = codemodAskedSchema.parse({ codemod: "required-parameter", under: [under] });
  const report = await runCodemod(asked, "writes", repo);
  return { report, text: repo.textOf(FILE), use: repo.textOf(USE) };
};

const sweptIn = (source: Text) => swept("packages", source, "");

const MOVED: readonly Row[] = [
  [
    "left out",
    "const f = (a: number, n: number = 30) => a * n;\nf(2);\n",
    "const f = (a: number, n: number) => a * n;\nf(2, 30);\n",
  ],
  [
    "given undefined",
    "const f = (n: number = 30, a?: number) => n;\nf(undefined, 1);\n",
    "const f = (n: number, a?: number) => n;\nf(30, 1);\n",
  ],
  ["given", "function f(n: number = 30) {}\nf(5);\n", "function f(n: number) {}\nf(5);\n"],
  [
    "left out with all the rest",
    "const f = (a = -1, b = 'x') => b;\nf();\nf(3);\n",
    "const f = (a: number, b: string) => b;\nf(-1, 'x');\nf(3, 'x');\n",
  ],
  [
    "left out before one that's optional",
    "const f = (b = true, a?: number) => b;\nf();\n",
    "const f = (b: boolean, a?: number) => b;\nf(true);\n",
  ],
  [
    "given what's never undefined",
    "const m: number = 1;\nconst f = (n: number = 2) => n;\nf(m);\n",
    "const m: number = 1;\nconst f = (n: number) => n;\nf(m);\n",
  ],
  [
    "left out inside another call of it",
    "const f = (a: number, n = 2) => a;\nf(f(1));\n",
    "const f = (a: number, n: number) => a;\nf(f(1, 2), 2);\n",
  ],
  [
    "a list or an object",
    "interface O {}\nconst f = (a: readonly string[] = ['a', `b`], o: O = { n: 1, s: null }) => a;\nf();\n",
    "interface O {}\nconst f = (a: readonly string[], o: O) => a;\nf(['a', `b`], { n: 1, s: null });\n",
  ],
  [
    "undefined, with a type",
    "const f = (n: number | undefined = undefined) => n;\nf();\n",
    "const f = (n: number | undefined) => n;\nf(undefined);\n",
  ],
  [
    "of a type that's given, and never undefined",
    "const f = <T extends number>(n: T = 2) => n;\nf();\n",
    "const f = <T extends number>(n: T) => n;\nf(2);\n",
  ],
  [
    "a function expression's",
    "const f = function (n = 2) {};\nf();\n",
    "const f = function (n: number) {};\nf(2);\n",
  ],
  [
    "after a this",
    "function f(this: O, n = 2n) {}\nf();\n",
    "function f(this: O, n: bigint) {}\nf(2n);\n",
  ],
];

describe("a default that goes", () => {
  it.each(MOVED)("is given where a call had it: %s", async (_what, source, made) => {
    // Arrange, Act
    const { report, text } = await sweptIn(source);

    // Assert
    expect(text).toBe(made);
    expect(report).toMatchObject({ left: [] });
  });

  it("is given in another file too, by the name it's imported as, and each place is counted", async () => {
    // Arrange, Act
    const { report, use } = await swept(
      "packages",
      "export const f = (n = 2) => n;\nexport { f as g };\n",
      'import { f as h } from "../a/f.ts";\nh();\nh(3);\nh();\n',
    );

    // Assert
    expect(use).toBe('import { f as h } from "../a/f.ts";\nh(2);\nh(3);\nh(2);\n');
    expect(report).toMatchObject({
      changed: [
        { file: FILE, places: 1 },
        { file: USE, places: 2 },
      ],
    });
  });

  it("is given where it's called through all its file exports", async () => {
    // Arrange, Act
    const { use } = await swept(
      "packages",
      "export const f = (n = 2) => n;\n",
      'import * as all from "../a/f.ts";\nall.f();\n',
    );

    // Assert
    expect(use).toBe('import * as all from "../a/f.ts";\nall.f(2);\n');
  });

  it("is nothing told of where it's a field's, in what a function's given", async () => {
    // Arrange, Act
    const { report } = await sweptIn("const f = ({ n = 1 }: { readonly n?: number }) => n;\n");

    // Assert
    expect(report).toMatchObject({ changed: [], left: [] });
  });
});

const METHOD = "a method: its calls through an interface or a base class aren't all found";
const NAMELESS = "it has no name its calls are found by";
const TAKEN_APART = "it's taken apart where it's given: write what's missing at its calls";
const MAY_BE_UNDEFINED =
  "a call may give it undefined and mean its default: take undefined out of its type first";
const UNTYPED = "its type comes from its default: give it a type first";

const LEFT: readonly Row[] = [
  ["a name", "const f = (n = base) => n;\n", "f's n: its default, base, isn't a literal"],
  ["worked out", "const f = (n = !on) => n;\n", "f's n: its default, !on, isn't a literal"],
  [
    "an object of names",
    "const f = (o: O = { n }) => o;\n",
    "f's o: its default, { n }, isn't a literal",
  ],
  ["a list with no type", "const f = (n = []) => n;\n", `f's n: ${UNTYPED}`],
  ["null with no type", "const f = (n = null) => n;\n", `f's n: ${UNTYPED}`],
  ["taken apart", "const f = ({ b = 1 } = {}) => b;\nf();\n", `f's { b = 1 }: ${TAKEN_APART}`],
  [
    "that a call may mean by undefined",
    "const f = (n: number | undefined = 2) => n;\nf(maybe);\n",
    `f's n: ${MAY_BE_UNDEFINED}`,
  ],
  [
    "of a type of its own that has undefined in it",
    "type N = number | undefined; const f = (n: N = 2) => n;\n",
    `f's n: ${MAY_BE_UNDEFINED}`,
  ],
  ["of any type at all", "const f = (n: unknown = 2) => n;\n", `f's n: ${MAY_BE_UNDEFINED}`],
  ["of any", "const f = (n: any = 2) => n;\n", `f's n: ${MAY_BE_UNDEFINED}`],
  ["that may be void", "const f = (n: void | 1 = 1) => n;\n", `f's n: ${MAY_BE_UNDEFINED}`],
  ["of a type that's given", "const f = <T,>(n: T = 2) => n;\n", `f's n: ${MAY_BE_UNDEFINED}`],
  [
    "of a type that's given, and may be undefined",
    "const f = <T extends number | undefined>(n: T = 2) => n;\n",
    `f's n: ${MAY_BE_UNDEFINED}`,
  ],
  ["a method's", "class C { go(n = 2) {} }\n", `a function with no name's n: ${METHOD}`],
  [
    "a constructor's",
    "class C { constructor(n = 2) {} }\n",
    "a function with no name's n: a constructor: its calls aren't looked for",
  ],
  ["of no name", "[1].map((n = 2) => n);\n", `a function with no name's n: ${NAMELESS}`],
  [
    "of a name in a list",
    "const [f] = (n = 2) => n;\n",
    `a function with no name's n: ${NAMELESS}`,
  ],
  [
    "of a function handed on",
    "const f = (n = 2) => n;\n[1].map(f);\n",
    `f's n: it's used as a value at ${FILE}:2`,
  ],
  [
    "of a function whose own member's called",
    "const f = (n = 2) => n;\nf.call(null);\n",
    `f's n: it's used as a value at ${FILE}:2`,
  ],
  [
    "of a call that spreads",
    "const f = (a: number, n = 2) => n;\nf(...[1]);\n",
    `f's n: a call spreads its arguments at ${FILE}:2`,
  ],
  [
    "that a call gives what may be undefined",
    "const f = (n: number = 2) => n;\nconst g = (m?: number) => f(m);\n",
    `f's n: a call gives it what may be undefined, and so its default, at ${FILE}:2`,
  ],
  [
    "that a call gives a field that may not be there",
    "const f = (a: number, n = 'x') => n;\nconst g = (o: { n?: string }) => f(1, o.n);\n",
    `f's n: a call gives it what may be undefined, and so its default, at ${FILE}:2`,
  ],
  [
    "after one that's optional",
    "const f = (a?: number, b = true) => b;\nf();\n",
    "f's b: a, before it, is optional, and one that's required can't come after it",
  ],
];

describe("a default that stays", () => {
  it.each(LEFT)("says why: %s", async (_what, source, because) => {
    // Arrange, Act
    const { report, text } = await sweptIn(source);

    // Assert
    expect(text).toBe(source);
    expect(report).toMatchObject({
      changed: [],
      left: [{ file: FILE, line: 1, left: { why: "not-every-call", because } }],
    });
  });

  it("keeps those after it, so no argument lands in another's place, and not those before", async () => {
    // Arrange, Act
    const { report, text } = await sweptIn("const f = (a = 1, b = base, c = 3) => a;\nf();\n");

    // Assert
    expect(text).toBe("const f = (a: number, b = base, c = 3) => a;\nf(1);\n");
    expect(report).toMatchObject({
      left: [
        { left: { because: "f's b: its default, base, isn't a literal" } },
        { left: { because: "f's c: b's, before it, stays" } },
      ],
    });
  });
});

describe("a call that's in a file it may not change", () => {
  const source = "export const f = (n = 2) => n;\n";

  it("keeps the default where it had it, and is named", async () => {
    // Arrange, Act
    const { report } = await swept(
      "packages/one/a",
      source,
      'import { f } from "../a/f.ts";\nf();\n',
    );

    // Assert
    expect(report).toMatchObject({
      changed: [],
      left: [{ file: FILE, line: 1, left: { why: "call-outside", file: USE } }],
    });
  });

  it("doesn't, where it gave its own", async () => {
    // Arrange, Act
    const { report } = await swept(
      "packages/one/a",
      source,
      'import { f } from "../a/f.ts";\nf(1);\n',
    );

    // Assert
    expect(report).toMatchObject({ changed: [{ file: FILE, places: 1 }], left: [] });
  });
});
