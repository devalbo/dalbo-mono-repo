import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { linted } from "./linted.ts";
import { type NakedType, nakedTypeSchema } from "#src/nakedTypes/naked.contract.ts";
import type { Words } from "#tests/helpers/written.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * NAKED-01 (slice-038): each place `string` or `number` can be written as a type is found, by line and column, and what
 * only looks like one isn't. By the real lint and the check's own config, since what it finds is the lint's to say.
 */

const LETTER: Readonly<Record<NakedType["word"], "s" | "n">> = { string: "s", number: "n" };
/** What was found; none where it wasn't read. */
const foundOf = (read: ReturnType<typeof linted>) => (read.is === "read" ? read.found : []);
/** Each naked type in a one-line file, as `n@<column>` or `s@<column>`. */
const at = (text: Words) => {
  const read = linted({ "packages/a/src/a.ts": `${text}\n` });
  if (read.is === "not-read") throw new Error(read.report.lines.join("\n"));
  return read.found
    .toSorted((one, other) => one.column - other.column)
    .map(
      ({ line, column, word }) => `${line === 1 ? "" : `line ${line} `}${LETTER[word]}@${column}`,
    );
};

describe("a naked type", () => {
  it.each([
    ["a parameter", "export const a = (b: string) => b;", ["s@22"]],
    ["a result", "export const a = (): number => 1;", ["n@22"]],
    ["a variable", "export const a: string = b;", ["s@17"]],
    ["a field", "export interface A { readonly b: number }", ["n@34"]],
    ["an alias", "export type A = string;", ["s@17"]],
    ["a list", "export type A = string[];", ["s@17"]],
    ["a list, read only", "export type A = readonly number[];", ["n@26"]],
    ["a tuple", "export type A = [string, number];", ["s@18", "n@26"]],
    ["a union", "export type A = string | null;", ["s@17"]],
    ["within another's", "export type A = Record<string, number>;", ["s@24", "n@32"]],
    ["what a type parameter extends", "export type A<B extends string> = B;", ["s@25"]],
    ["a type parameter's default", "export type A<B = number> = B;", ["n@19"]],
    ["a type argument", "export const a = new Map<string, B>();", ["s@26"]],
    ["said by as", "export const a = b as string;", ["s@23"]],
    ["said by satisfies", "export const a = b satisfies number;", ["n@30"]],
    ["a template's", "export type A = `a-${string}`;", ["s@22"]],
    ["an index's", "export interface A { [b: string]: C }", ["s@26"]],
    ["a guard's", "export const a = (b: unknown): b is string => c(b);", ["s@37"]],
    ["a function type's", "export type A = (b: string) => void;", ["s@21"]],
    ["a class's", "export class A { b: number = 1; }", ["n@21"]],
    ["String, with a capital", "export const a = (b: String) => b;", ["s@22"]],
    ["Number, with a capital", "export type A = Number;", ["n@17"]],
    ["what String gives", "export type A = ReturnType<typeof String>;", ["s@17"]],
    ["what Number gives", "export type A = ReturnType<typeof Number>;", ["n@17"]],
    ["what a list of strings holds", "export type A = string[][number];", ["s@17"]],
    ["a tuple of one", "export type A = [number];", ["n@18"]],
    ["a map's key", "export type A = Map<number, B>;", ["n@21"]],
    ["an index's, by number", "export interface A { [b: number]: C }", ["n@26"]],
    ["a record's by string", "export type A = B[string];", ["s@19"]],
    ["an index with something beside it", `export type A = B[number | "c"];`, ["n@19"]],
    ["an index by Number, with a capital", "export type A = B[Number];", ["n@19"]],
  ])("is found as %s", (_name, text, places) => {
    // Act, Assert
    expect(at(text)).toStrictEqual(places);
  });
});

describe("a naked type, in more than one file", () => {
  it("is named by its file and line, in each file that has one", () => {
    // Act
    const read = linted({
      "packages/a/src/a.ts": "export const a = 1;\n\nexport type A = string;\n",
      "packages/b/tests/b.ts": "export type B =\n  | number;\n",
      "packages/b/tests/clean.ts": "export type C = null;\n",
    });

    // Assert
    expect(foundOf(read).toSorted((one, other) => other.line - one.line)).toStrictEqual([
      nakedTypeSchema.parse({ file: "packages/a/src/a.ts", line: 3, column: 17, word: "string" }),
      nakedTypeSchema.parse({ file: "packages/b/tests/b.ts", line: 2, column: 5, word: "number" }),
    ]);
  });
});

describe("what only looks like one", () => {
  it.each([
    ["a value's type, asked", `export const a = typeof b === "string";`],
    ["zod's call", "export const a = z.string();"],
    ["a comment", "// a string, or a number: string\nexport const a = 1;"],
    ["a string's own text", `export const a = "b: string, c: number";`],
    ["a name of its own", "export const string = 1; export const a = { number: string };"],
    ["a type of another name", "export type A = StringOf<numberSchema>;"],
    ["String called", "export const a = String(b);"],
    ["what another function gives", "export type A = ReturnType<typeof b>;"],
    ["another's String", "export type A = z.String;"],
    ["a literal", `export type A = "string" | 3;`],
    // `X[number]` says "one of this list's items", and no brand could go there (Design 1, cl-vk7/376).
    ["a list's index", "export type A = (typeof B)[number];"],
    ["a named list's index", "export type A = B[number];"],
    ["the index of a list within another's", `export type A = B["c"][number][number];`],
  ])("is let by: %s", (_name, text) => {
    // Act, Assert
    expect(at(text)).toStrictEqual([]);
  });
});
