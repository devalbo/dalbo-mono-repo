/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/namedShapesPlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noUnnamedReturnShape } from "#src/plugins/namedShapesPlugin.ts";

/**
 * no-unnamed-return-shape (src/plugins/namedShapesPlugin.ts): an object type literal
 * in a function's written return type is refused, alone or nested; the enclosing function's
 * parameters are left alone.
 */

const ALLOWED: readonly Allowed[] = [
  {
    name: "a named return type",
    code: "type Pair = { a: number; b: number };\nexport function pair(): Pair { return { a: 1, b: 2 }; }",
  },
  {
    name: "a named union return",
    code: [
      'type Answer = { kind: "ok"; n: number } | { kind: "no" };',
      'export const answer = (): Answer => ({ kind: "no" });',
    ].join("\n"),
  },
  {
    name: "an inline parameter type, left alone",
    code: "export function take(p: { label: string }): string { return p.label; }",
  },
  {
    name: "an arrow with an inline parameter type and a named return",
    code: "type Out = { n: number };\nexport const f = (p: { n: number }): Out => p;",
  },
  {
    name: "no written return type",
    code: "export const f = () => ({ a: 1 });",
  },
  {
    name: "a Promise of a named type",
    code: "type Row = { id: string };\nexport async function load(): Promise<Row> { return { id: '1' }; }",
  },
];

const REFUSED: readonly Refused[] = [
  {
    name: "an object literal return type on a function",
    code: "export function pair(): { a: number; b: number } { return { a: 1, b: 2 }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an object literal return type on an arrow",
    code: "export const pair = (): { a: number } => ({ a: 1 });",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a union of object literals",
    code: "export function f(): { a: 1 } | { b: 2 } { return { a: 1 }; }",
    errors: [
      { message: /Name the return shape/u, line: 1 },
      { message: /Name the return shape/u, line: 1 },
    ],
  },
  {
    name: "a Promise of an object literal",
    code: "export async function load(): Promise<{ id: string }> { return { id: '1' }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a method's object literal return type",
    code: "export class Box { get(): { n: number } { return { n: 1 }; } }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a named type unioned with an object literal",
    code: "type Ok = { ok: true };\nexport function f(): Ok | { err: string } { return { ok: true }; }",
    errors: [{ message: /Name the return shape/u, line: 2 }],
  },
  {
    name: "an array of object literals",
    code: "export function rows(): { id: string }[] { return []; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a tuple holding an object literal",
    code: "export function pair(): [{ a: number }] { return [{ a: 1 }]; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an optional tuple element holding an object literal",
    code: "export function pair(): [{ a: number }?] { return []; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a rest tuple element holding an object literal",
    code: "export function rows(): [...{ id: string }[]] { return []; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a named tuple member holding an object literal",
    code: "export function pair(): [head: { a: number }] { return [{ a: 1 }]; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a parenthesized object literal",
    code: "export function one(): ({ a: number }) { return { a: 1 }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a readonly array of object literals",
    code: "export function rows(): readonly { id: string }[] { return []; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an intersection of object literals",
    code: "export function both(): { a: number } & { b: string } { return { a: 1, b: 'x' }; }",
    errors: [
      { message: /Name the return shape/u, line: 1 },
      { message: /Name the return shape/u, line: 1 },
    ],
  },
  {
    name: "a function type that returns an object literal",
    code: "export function factory(): () => { n: number } { return () => ({ n: 1 }); }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a mapped type whose values are object literals",
    code: "export function map(): { [K in string]: { n: number } } { return {}; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a conditional type with an object literal arm",
    code: "export function pick<T>(): T extends string ? { s: true } : number { return 1 as never; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an indexed access into an object literal type",
    code: 'export function field(): { a: { n: number } }["a"] { return { n: 1 }; }',
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a constructor type that returns an object literal",
    code: "export function ctor(): new () => { n: number } { return class { n = 1; }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a function type with a defaulted parameter object literal",
    code: "export function take(): (p: { label: string } = { label: '' }) => string { return (p) => p.label; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a function type whose parameter is an object literal, nested in the return",
    code: "export function take(): (p: { label: string }) => string { return (p) => p.label; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a function type with a rest parameter object literal, nested in the return",
    code: "export function take(): (...p: { label: string }[]) => string { return () => ''; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a function type with an untyped parameter, returning an object literal",
    code: "export function take(): (p) => { n: number } { return () => ({ n: 1 }); }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an import type with an object literal type argument",
    code: 'export function load(): import("mod").Box<{ id: string }> { return {} as never; }',
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a declare function with an object literal return",
    code: "export declare function load(): { id: string };",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an abstract method with an object literal return",
    code: "export abstract class Box { abstract get(): { n: number }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an interface method with an object literal return",
    code: "export interface Box { get(): { n: number }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an interface call signature with an object literal return",
    code: "export interface Fn { (): { n: number }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "an interface construct signature with an object literal return",
    code: "export interface Ctor { new (): { n: number }; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
  {
    name: "a type predicate with an object literal",
    code: "export function isRow(x: unknown): x is { id: string } { return true; }",
    errors: [{ message: /Name the return shape/u, line: 1 }],
  },
];

describe("no-unnamed-return-shape", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noUnnamedReturnShape, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noUnnamedReturnShape, each);

    // Assert
    expect(problem).toBeNull();
  });
});
