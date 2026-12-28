/** From bfg-mono-repo's tooling/scripts/tests/lint/immutable/immutablePlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noAssignOntoExisting } from "#src/immutable/immutablePlugin.ts";

/**
 * no-assign-onto-existing (src/immutable/immutablePlugin.ts): `Object.assign` onto anything but an
 * object made right there is refused, as it writes onto a value something else may hold.
 */

const ALLOWED: readonly Allowed[] = [
  {
    name: "a copy by spread",
    code: "export const moved = (entry: { n: number }) => ({ ...entry, n: entry.n + 1 });",
  },
  {
    name: "Object.assign onto a new empty object",
    code: "export const merged = (a: object, b: object): object => Object.assign({}, a, b);",
  },
  {
    name: "Object.assign onto an object literal made there",
    code: "export const made = (b: object): object => Object.assign({ kind: 'x' }, b);",
  },
  {
    name: "Object.assign onto a new error, an array, a function and a class made there",
    code: [
      "export const failed = Object.assign(new Error('gone'), { code: 'ENOENT' });",
      "export const listed = Object.assign([1], { note: 'x' });",
      "export const opened = Object.assign(() => null, { tool: 'x' });",
      "export const opener = Object.assign(function () { return 1; }, { tool: 'x' });",
      "export const made = Object.assign(class {}, { tool: 'x' });",
    ].join("\n"),
  },
  {
    name: "Object.assign onto globalThis, a global set on purpose",
    code: "Object.assign(globalThis, { room: 1 });\nexport {};",
  },
  {
    name: "another assign that isn't Object's",
    code: "declare const store: { assign: (t: object) => void };\nstore.assign({});\nexport {};",
  },
  {
    name: "Object.assign named by a computed key",
    code: "export const f = (a: object): object => Object['assign'](a, {});",
  },
  {
    name: "Object.assign with no arguments",
    code: "export const f = (): object => Object.assign();",
  },
];

const REFUSED: readonly Refused[] = [
  {
    name: "Object.assign onto a value passed in",
    code: "export const moved = (entry: { n: number }) => Object.assign(entry, { n: entry.n + 1 });",
    errors: [{ message: /writes onto its first argument/u }],
  },
  {
    name: "Object.assign onto another global's name",
    code: "declare const window: object;\nObject.assign(window, { room: 1 });\nexport {};",
    errors: [{ message: /writes onto its first argument/u }],
  },
  {
    name: "Object.assign onto a value held elsewhere",
    code: "const shared = { a: 1 };\nObject.assign(shared, { a: 2 });\nexport { shared };",
    errors: [{ message: /writes onto its first argument/u }],
  },
];

describe("no-assign-onto-existing", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noAssignOntoExisting, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noAssignOntoExisting, each);

    // Assert
    expect(problem).toBeNull();
  });
});
