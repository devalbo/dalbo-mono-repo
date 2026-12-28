/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/parametersPlugin.test.ts at 7ce6e0de0. */
import type { SourceText } from "#src/plugins/syntax.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noDefaults } from "#src/plugins/parametersPlugin.ts";

/**
 * parameters/no-defaults (src/plugins/parametersPlugin.ts): a default anywhere in a function's
 * parameters is refused, in the list, at any depth of a destructured one, and on a constructor's
 * parameter property, and in a `catch` binding; a destructuring default in a `const`, a rest
 * parameter and a `catch` binding with no default pass.
 */

/** `source`, refused `count` times. */
const refused = (name: SourceText, source: SourceText, count: 1 | 2) => ({
  name,
  code: source,
  errors: Array.from({ length: count }, () => ({ message: /A parameter default/u })),
});

const ALLOWED: readonly Allowed[] = [
  {
    name: "every parameter passed",
    code: "export const f = (limit: number, { seat }: { seat: string }): string => String(limit) + seat;",
  },
  {
    name: "a destructuring default in a const",
    code: "declare const x: { a?: number };\nexport const { a = 1 } = x;",
  },
  {
    name: "a rest parameter",
    code: "export function f(...rest: readonly number[]): number { return rest.length; }",
  },
  {
    name: "a catch clause's binding, and one with none",
    code: "export const f = (): string => { try { return 'a'; } catch (error) { return String(error); } };\nexport const g = (): string => { try { return 'a'; } catch { return 'b'; } };",
  },
  {
    name: "a constructor's parameter property with no default",
    code: "export class C { constructor(private readonly x: number) {} }",
  },
  {
    name: "a default in a function's body, not its parameters",
    code: "export const f = (x: { a?: number }): number => { const { a = 1 } = x; return a; };",
  },
];

const REFUSED: readonly Refused[] = [
  refused("a default in an arrow's list", "export const f = (limit = 30): number => limit;", 1),
  refused(
    "a default in a function declaration's list",
    "export function f(a: number, b = 2): number { return a + b; }",
    1,
  ),
  refused(
    "a default in a function expression's list",
    "export const f = function (a = 1): number { return a; };",
    1,
  ),
  refused(
    "a default inside a destructured parameter",
    "export const f = ({ seat = null }: { seat?: string | null }): unknown => seat;",
    1,
  ),
  refused(
    "a default deep in nesting",
    "export const f = ({ a: [b = 1] }: { a: number[] }): number => b;",
    1,
  ),
  refused(
    "a default on a destructured parameter and inside it, each refused",
    "export const f = ({ a = 1 }: { a?: number } = {}): number => a;",
    2,
  ),
  refused(
    "a default inside a rest parameter's pattern",
    "export const f = (...[a = 1]: number[]): number => a;",
    1,
  ),
  refused(
    "a default on a constructor's parameter property",
    "export class C { constructor(private readonly x = 1) {} }",
    1,
  ),
  refused("a default on a method", "export class C { m(a = 1): number { return a; } }", 1),
  refused(
    "a hole, a default and a rest pattern in an array parameter",
    "export const f = ([, a = 1, ...{ length = 0 }]: number[]): number => a + length;",
    2,
  ),
  refused(
    "a default in a catch's destructured binding, at any depth",
    "export const f = (): string => { try { return 'a'; } catch ({ message = '', cause: [first = 0] }) { return message + String(first); } };",
    2,
  ),
];

describe("no-defaults", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noDefaults, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noDefaults, each);

    // Assert
    expect(problem).toBeNull();
  });
});
