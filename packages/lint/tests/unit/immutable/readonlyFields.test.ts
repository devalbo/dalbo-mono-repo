/** From bfg-mono-repo's tooling/scripts/tests/lint/immutable/readonlyFields.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { readonlyFields } from "#src/immutable/immutablePlugin.ts";

/**
 * readonly-fields (src/immutable/immutablePlugin.ts): a type's fields, index signatures and list types
 * are readonly, unless a disable says one is written in place.
 */

const ALLOWED: readonly Allowed[] = [
  {
    name: "readonly fields in an interface and a type literal",
    code: "export interface A { readonly n: number }\nexport type B = { readonly s: string };",
  },
  {
    name: "a readonly index signature",
    code: "export interface Counts { readonly [name: string]: number }",
  },
  {
    name: "readonly lists, nested and in a parameter",
    code: "export const f = (rows: readonly (readonly number[])[]): number => rows.length;",
  },
  {
    name: "a list a function fills and returns, its own, made there",
    code: "export const f = (): readonly number[] => { const out: number[] = []; out.push(1); return out; };",
  },
  {
    name: "a type argument in an expression, a cast, and a class's own field",
    code: [
      "export const m = new Map<string, number[]>();",
      "export const n = [] as number[];",
      "export class Bag { items: number[] = []; }",
    ].join("\n"),
  },
  {
    name: "a field, and a whole type, written in place, each tagged with its reason",
    code: [
      "export interface Link {",
      "  /** @mutable replaced on every retry */",
      "  current: string;",
      "}",
      "/** @mutable a counter the sender bumps as it sends */",
      "export interface Metrics { sent: number; seen: string[] }",
    ].join("\n"),
  },
  {
    name: "a method, which isn't a field",
    code: "export interface Clock { now(): number }",
  },
];

const REFUSED: readonly Refused[] = [
  {
    name: "a field without readonly",
    code: "export interface A { n: number }",
    errors: [{ message: /A field is readonly/u }],
  },
  {
    name: "a type literal's field without readonly",
    code: "export type B = { s: string };",
    errors: [{ message: /A field is readonly/u }],
  },
  {
    name: "an index signature without readonly",
    code: "export interface Counts { [name: string]: number }",
    errors: [{ message: /A field is readonly/u }],
  },
  {
    name: "a list type without readonly, and the readonly list's mutable inner list",
    code: "export const f = (a: number[], b: readonly number[][]): number => a.length + b.length;",
    errors: [{ message: /A list type is readonly/u }, { message: /A list type is readonly/u }],
  },
  {
    name: "a callback field, even one tagged @mutable",
    code: "export interface Hooks {\n  /** @mutable swapped when the page changes */\n  onChange: () => void;\n}",
    errors: [{ message: /holding a callback is readonly, always/u }],
  },
  {
    name: "a callback field that may be none, tagged @mutable",
    code: "/** @mutable woken as the pace changes */\nexport interface Pacer { wake: (() => void) | undefined }",
    errors: [{ message: /holding a callback is readonly, always/u }],
  },
  {
    name: "a list in an abstract method's parameter",
    code: "export abstract class Reader { abstract read(rows: number[]): void; }",
    errors: [{ message: /A list type is readonly/u }],
  },
  {
    name: "a tag without its reason",
    code: "export interface Link {\n  /** @mutable */\n  current: string;\n}",
    errors: [{ message: /says why/u }],
  },
  {
    name: "a list in a type alias, a return, and a field of a variable's own type",
    code: [
      "export type Rows = number[];",
      "export const f = (): number[] => [];",
      "export const v: { readonly rows: number[] } = { rows: [] };",
    ].join("\n"),
    errors: [
      { message: /A list type is readonly/u },
      { message: /A list type is readonly/u },
      { message: /A list type is readonly/u },
    ],
  },
];

describe("readonly-fields", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(readonlyFields, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(readonlyFields, each);

    // Assert
    expect(problem).toBeNull();
  });
});
