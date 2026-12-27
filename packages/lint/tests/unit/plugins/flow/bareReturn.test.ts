import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noBareReturnBesideValue } from "#src/plugins/flowPlugin.ts";
import type { SourceText } from "#src/plugins/syntax.ts";

/**
 * no-bare-return-beside-value (src/plugins/flowPlugin.ts; slice-023j): in a function that returns a value anywhere, each `return` with
 * none is refused where it stands. It asks no types, and a function inside another is its own.
 */

/** `code` refused at each of `lines`, where a bare return is. */
const bareAt = (
  name: SourceText,
  code: SourceText,
  ...lines: readonly (1 | 2 | 3 | 4)[]
): Refused => ({
  name,
  code,
  errors: lines.map((line) => ({ message: /bare return/u, line })),
});

const ALLOWED: readonly Allowed[] = [
  {
    name: "undefined returned by its name, the type written",
    code: "export function f(n: number): number | undefined {\n  if (n > 1) return undefined;\n  return n;\n}",
  },
  {
    name: "a switch that returns from every case, with no default",
    code: 'export const f = (k: "a" | "b"): number => {\n  switch (k) {\n    case "a": return 1;\n    case "b": return 2;\n  }\n};',
  },
  {
    name: "bare returns, and no value returned anywhere",
    code: "export function f(n: number): void {\n  if (n > 2) return;\n  if (n > 1) return;\n  console.log(n);\n}",
  },
  {
    name: "a bare return in a function inside one that returns a value",
    code: "export function f(ns: readonly number[]): number {\n  ns.forEach((n) => { if (n > 1) return; console.log(n); });\n  return ns.length;\n}",
  },
  {
    name: "a value returned by a function inside one with a bare return",
    code: "export function f(ns: readonly number[]): void {\n  if (ns.length === 0) return;\n  console.log(ns.map((n) => { return n + 1; }), ns.map((n) => n + 1));\n}",
  },
  {
    name: "a constructor's bare return, beside a method that returns a value",
    code: "export class C {\n  constructor(n: number) { if (n > 1) return; console.log(n); }\n  m(): number { return 1; }\n}",
  },
  {
    name: "a constructor's, where it returns an object elsewhere: it gives nothing back by its nature",
    code: "export class C {\n  constructor(n: number) { if (n > 1) return; return { n }; }\n}",
  },
  {
    name: "one of a function inside a constructor that returns an object",
    code: "export class C {\n  constructor(ns: readonly number[]) { ns.forEach((n) => { if (n > 1) return; console.log(n); }); return { ns }; }\n}",
  },
  {
    name: "a path that ends with no return, where the type has void beside a value: let go, by the plan's Design 6",
    code: "export function f(n: number): number | void {\n  if (n > 1) { return n; }\n}",
  },
];

const REFUSED: readonly Refused[] = [
  bareAt("a function", "export function f(n: number) {\n  if (n > 1) return;\n  return n;\n}", 2),
  bareAt("an arrow", "export const f = (n: number) => {\n  if (n > 1) return;\n  return n;\n};", 2),
  bareAt(
    "the value first",
    "export function f(n: number) {\n  if (n > 1) return n;\n  return;\n}",
    3,
  ),
  bareAt(
    "each bare one, and the value's once",
    "export function f(n: number) {\n  if (n > 2) return;\n  if (n > 1) return;\n  return n;\n}",
    2,
    3,
  ),
  bareAt(
    "undefined by its name counts as a value",
    "export function f(n: number) {\n  if (n > 1) return;\n  return undefined;\n}",
    2,
  ),
  bareAt(
    "a call's result returned where nothing is given",
    "export function f(n: number): void {\n  if (n > 1) return;\n  return console.log(n);\n}",
    2,
  ),
  bareAt(
    "an async one",
    "export async function f(n: number) {\n  if (n > 1) return;\n  return n;\n}",
    2,
  ),
  bareAt(
    "a method",
    "export class C {\n  m(n: number) { if (n > 1) return;\n    return n; }\n}",
    2,
  ),
  bareAt(
    "a function inside a constructor",
    "export class C {\n  constructor() { const g = (n: number) => { if (n > 1) return;\n    return n; }; g(1); }\n}",
    2,
  ),
  bareAt(
    "a method named as a constructor is, in an object",
    "export const o = {\n  constructor(n: number) { if (n > 1) return;\n    return n; },\n};",
    2,
  ),
  bareAt("a getter", "export const o = {\n  get x() { if (o) return;\n    return 1; },\n};", 2),
  bareAt("a generator", "export function* f(n: number) {\n  if (n > 1) return;\n  return n;\n}", 2),
  bareAt(
    "the function inside alone, the one around it returning nothing",
    "export function f(): void {\n  const g = (n: number) => { if (n > 1) return;\n    return n; };\n  g(1); return;\n}",
    2,
  ),
  bareAt(
    "the one around, after a function inside it",
    "export function f(n: number) {\n  const g = (): void => { return; };\n  if (n > 1) return;\n  g(); return n;\n}",
    3,
  ),
  bareAt(
    "deep in a switch, a loop and a try",
    "export function f(k: number) {\n  switch (k) { case 1: return; default: }\n  for (;;) { try { return; } finally { k; } }\n  return k;\n}",
    2,
    3,
  ),
];

describe("no-bare-return-beside-value", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noBareReturnBesideValue, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noBareReturnBesideValue, each);

    // Assert
    expect(problem).toBeNull();
  });
});
