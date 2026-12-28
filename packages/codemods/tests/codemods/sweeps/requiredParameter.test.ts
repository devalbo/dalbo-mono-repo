import { describe, expect, it } from "vitest";
import { runCodemod, requiredParameter } from "#src/codemods/entry.ts";
import { inMemoryProject, textOf } from "#tests/fixtures/inMemory.ts";

/**
 * required-parameter (src/codemods/requiredParameter.ts): each parameter's default dropped, and
 * passed at every call that left it out.
 */

/** A run's project, the files it changed, and its notes. */
interface RunOutcome {
  readonly project: ReturnType<typeof inMemoryProject>;
  readonly changed: readonly string[];
  readonly notes: readonly string[];
}

/** Runs required-parameter under `under` over `files`: the project, what changed, and its notes. */
const run = (files: Readonly<Record<string, string>>, under: string): RunOutcome => {
  const project = inMemoryProject(files);
  const notes: string[] = [];
  const changed = runCodemod(project, requiredParameter, {
    argv: ["--under", under],
    saving: "write",
    workingFolder: "/",
    note: (line) => {
      notes.push(line);
    },
  });
  return { project, changed, notes };
};

/** A function of each kind with a default, and calls to each from another folder. */
const MOVED_FILES = {
  "/a/limits.ts": [
    "export function page(rows: number, limit = 30): number { return rows * limit; }",
    'export const label = (name: string, mark: string = "!"): string => name + mark;',
    "export class Shelf { take(count = 1): number { return count; } }",
    "export const both = (first = -1, second = 'x'): string => String(first) + second;",
    "export const late = (head?: number, tail = true): boolean => tail && head === undefined;",
    "export function own(this: Shelf, step = 2n): bigint { return step; }",
    "",
  ].join("\n"),
  "/b/use.ts": [
    'import { both, label, late, own, page, Shelf } from "../a/limits.ts";',
    "export const a = page(2);",
    "export const b = page(2, undefined);",
    "export const c = page(2, 5);",
    'export const d = label("n");',
    "export const e = new Shelf().take();",
    "export const f = both();",
    "export const g = both(3);",
    "export const h = late();",
    "export const i = own.call(new Shelf());",
    "",
  ].join("\n"),
};

describe("moving each default to its calls", () => {
  it("passes the old default where a call left it out or passed undefined, gives an untyped parameter its type, and leaves a method's", () => {
    // Act
    const { project, changed, notes } = run(
      {
        ...MOVED_FILES,
        "/b/use.ts": MOVED_FILES["/b/use.ts"].replace(
          "export const i = own.call(new Shelf());\n",
          "",
        ),
      },
      "a",
    );

    // Assert
    expect(notes).toStrictEqual([
      "left /a/limits.ts:3 take's count: a method: calls through an interface or a base class, and overriding methods, aren't all found",
    ]);
    expect(changed).toStrictEqual(["/a/limits.ts", "/b/use.ts"]);
    expect(textOf(project, "/a/limits.ts")).toBe(
      [
        "export function page(rows: number, limit: number): number { return rows * limit; }",
        "export const label = (name: string, mark: string): string => name + mark;",
        "export class Shelf { take(count = 1): number { return count; } }",
        "export const both = (first: number, second: string): string => String(first) + second;",
        "export const late = (head?: number, tail: boolean): boolean => tail && head === undefined;",
        "export function own(this: Shelf, step: bigint): bigint { return step; }",
        "",
      ].join("\n"),
    );
    expect(textOf(project, "/b/use.ts")).toBe(
      [
        'import { both, label, late, own, page, Shelf } from "../a/limits.ts";',
        "export const a = page(2, 30);",
        "export const b = page(2, 30);",
        "export const c = page(2, 5);",
        'export const d = label("n", "!");',
        "export const e = new Shelf().take();",
        "export const f = both(-1, 'x');",
        "export const g = both(3, 'x');",
        "export const h = late(undefined, true);",
        "",
      ].join("\n"),
    );
  });
});

describe("moving defaults of other shapes", () => {
  it("moves a list or object of literals where the parameter has its own type", () => {
    // Act
    const { project, notes } = run(
      {
        "/a/lists.ts": [
          "export const tags = (list: readonly string[] = ['a', `b`]): number => list.length;",
          "export const opts = (o: { readonly n: number; readonly s: null } = { n: 1, s: null }): number => o.n;",
          "export const maybe = (n: number | undefined = undefined): number => n ?? 0;",
          "export const use = (): number => tags() + opts() + maybe();",
          "",
        ].join("\n"),
      },
      "a",
    );

    // Assert
    expect(notes).toStrictEqual([]);
    expect(textOf(project, "/a/lists.ts")).toBe(
      [
        "export const tags = (list: readonly string[]): number => list.length;",
        "export const opts = (o: { readonly n: number; readonly s: null }): number => o.n;",
        "export const maybe = (n: number | undefined): number => n ?? 0;",
        "export const use = (): number => tags(['a', `b`]) + opts({ n: 1, s: null }) + maybe(undefined);",
        "",
      ].join("\n"),
    );
  });
});

describe("moving a default from other kinds of function", () => {
  it("moves a default from a function expression a const holds", () => {
    // Act
    const { project, notes } = run(
      {
        "/a/f.ts":
          "export const f = function (n = 2): number { return n; };\nexport const one = f();\n",
      },
      "a",
    );

    // Assert
    expect(notes).toStrictEqual([]);
    expect(textOf(project, "/a/f.ts")).toBe(
      "export const f = function (n: number): number { return n; };\nexport const one = f(2);\n",
    );
  });

  it("leaves a destructured parameter's field default as it is, without a note", () => {
    // Act
    const { project, changed, notes } = run(
      {
        "/a/fields.ts": "export const seat = ({ n = 1 }: { readonly n?: number }): number => n;\n",
      },
      "a",
    );

    // Assert
    expect(notes).toStrictEqual([]);
    expect(changed).toStrictEqual([]);
    expect(textOf(project, "/a/fields.ts")).toBe(
      "export const seat = ({ n = 1 }: { readonly n?: number }): number => n;\n",
    );
  });
});

/** Each default left where it is, and the note that says why. */
const LEFT = [
  {
    what: "a default that isn't a literal",
    files: { "/a/f.ts": "const base = 3;\nexport const f = (n = base): number => n;\n" },
    says: "left /a/f.ts:2 f's n: its default, base, isn't a literal",
  },
  {
    what: "a negated name, which isn't a number",
    files: { "/a/f.ts": "const on = true;\nexport const f = (n = !on): boolean => n;\n" },
    says: "left /a/f.ts:2 f's n: its default, !on, isn't a literal",
  },
  {
    what: "an object with a shorthand field",
    files: {
      "/a/f.ts":
        "const n = 1;\nexport const f = (o: { readonly n: number } = { n }): number => o.n;\n",
    },
    says: "left /a/f.ts:2 f's o: its default, { n }, isn't a literal",
  },
  {
    what: "a list default whose parameter has no type of its own",
    files: { "/a/f.ts": "export const f = (list = []): number => list.length;\n" },
    says: "left /a/f.ts:1 f's list: its type comes from its default, a list or object: give it a type first",
  },
  {
    what: "a function with no name to find its calls by",
    files: { "/a/f.ts": "export const all = [1].map((n = 2) => n);\n" },
    says: "left /a/f.ts:1 an unnamed function's n: its function has no name its calls are found by",
  },
  {
    what: "a default function with no name",
    files: { "/a/f.ts": "export default function (n = 2): number { return n; }\n" },
    says: "left /a/f.ts:1 an unnamed function's n: its function has no name its calls are found by",
  },
  {
    what: "a method's, whose calls through an interface or a base class aren't all found",
    files: { "/a/f.ts": 'export class C { ["go"](n = 2): number { return n; } }\n' },
    says: "left /a/f.ts:1 an unnamed function's n: a method: calls through an interface or a base class, and overriding methods, aren't all found",
  },
  {
    what: "a function held by a destructuring",
    files: { "/a/f.ts": "export const [f] = (n = 2): number => n;\n" },
    says: "left /a/f.ts:1 an unnamed function's n: its function has no name its calls are found by",
  },
  {
    what: "a function passed as a value",
    files: {
      "/a/f.ts": "export const f = (n = 2): number => n;\nexport const all = [1].map(f);\n",
    },
    says: "left /a/f.ts:1 f's n: its function is used as a value at /a/f.ts:2",
  },
  {
    what: "a function whose own member is called",
    files: {
      "/a/f.ts": "export const f = (n = 2): number => n;\nexport const one = f.call(null);\n",
    },
    says: "left /a/f.ts:1 f's n: its function is used as a value at /a/f.ts:2",
  },
  {
    what: "a call that spreads its arguments",
    files: {
      "/a/f.ts":
        "export const f = (a: number, n = 2): number => a + n;\nexport const s = f(...[1]);\n",
    },
    says: "left /a/f.ts:1 f's n: a call spreads its arguments at /a/f.ts:2",
  },
];

describe("leaving a default it can't move safely", () => {
  it.each(LEFT)("leaves $what, and says why", ({ files, says }) => {
    // Act
    const { notes } = run(files, "a");

    // Assert
    expect(notes).toStrictEqual([says]);
  });

  it("leaves every default after one it leaves, so a call's arguments keep their places", () => {
    // Act
    const { project, notes } = run(
      {
        "/a/f.ts": [
          "const base = 1;",
          "export const f = (a = base, b = 2): number => a + b;",
          "export const one = f();",
          "",
        ].join("\n"),
      },
      "a",
    );

    // Assert
    expect(notes).toStrictEqual([
      "left /a/f.ts:2 f's a: its default, base, isn't a literal",
      "left /a/f.ts:2 f's b: an earlier parameter's default, a's, stays",
    ]);
    expect(textOf(project, "/a/f.ts")).toContain("export const one = f();");
  });

  it("drops its notes when nobody reads them", () => {
    // Arrange
    const project = inMemoryProject({
      "/a/f.ts": "export const f = (n = Math.PI): number => n;\n",
    });

    // Act
    const changed = runCodemod(project, requiredParameter, {
      argv: ["--under", "a"],
      saving: "dry-run",
      workingFolder: "/",
    });

    // Assert
    expect(changed).toStrictEqual([]);
  });
});
