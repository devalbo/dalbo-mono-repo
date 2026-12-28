/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/closedSetsPlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import {
  noStringDefault,
  noTagByReflection,
  noUntypedLiteralCollection,
} from "#src/plugins/closedSets/closedSetsSyntax.ts";

/** The closed-set lint rules on plain syntax (src/plugins/closedSets/closedSetsSyntax.ts): each parsed and run by oxlint on TypeScript it lets by, and refuses. */

const NO_UNTYPED_LITERAL_COLLECTION_ALLOWED: readonly Allowed[] = [
  { name: "a typed set", code: 'const s = new Set<Side>(["first", "second"]);' },
  { name: "a set of numbers", code: "const s = new Set([1, 2]);" },
  { name: "an empty set", code: "const s = new Set([]);" },
  { name: "a set of something else", code: "const s = new Set(sides);" },
  { name: "a map keyed by numbers", code: 'const m = new Map([[1, "a"]]);' },
  { name: "a map of empty pairs", code: "const m = new Map([[]]);" },
  { name: "another class", code: 'const w = new WeakSet(["a"]);' },
  { name: "a constructed class", code: 'const s = new (pick())(["a"]);' },
];

const NO_UNTYPED_LITERAL_COLLECTION_REFUSED: readonly Refused[] = [
  {
    name: "a set of strings",
    code: 'const s = new Set(["first", "second"]);',
    errors: [{ message: /A Set of string literals/u }],
  },
  {
    name: "a map keyed by strings",
    code: 'const m = new Map([["a", 1], ["b", 2]]);',
    errors: [{ message: /A Map of string literals/u }],
  },
];

describe("no-untyped-literal-collection", () => {
  it.each(named(NO_UNTYPED_LITERAL_COLLECTION_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noUntypedLiteralCollection, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_UNTYPED_LITERAL_COLLECTION_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noUntypedLiteralCollection, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NO_TAG_BY_REFLECTION_ALLOWED: readonly Allowed[] = [
  { name: "a tag read off a parsed value", code: 'const ok = value.kind === "a";' },
  { name: "a comparison that isn't equality", code: 'const ok = Reflect.get(x, "n") > "a";' },
  { name: "Reflect.get of a computed key", code: 'const ok = Reflect.get(x, key) === "a";' },
  { name: "Reflect.get with no key", code: 'const ok = Reflect.get(x) === "a";' },
  { name: "Reflect.get against a non-string", code: 'const ok = Reflect.get(x, "n") === 1;' },
];

const NO_TAG_BY_REFLECTION_REFUSED: readonly Refused[] = [
  {
    name: "a tag compared",
    code: 'const ok = Reflect.get(x, "kind") === "a";',
    errors: [{ message: /Reading a tag by Reflect.get/u }],
  },
  {
    name: "a tag compared the other way round",
    code: 'const ok = "a" !== Reflect.get(x, "kind");',
    errors: [{ message: /Reading a tag by Reflect.get/u }],
  },
];

describe("no-tag-by-reflection", () => {
  it.each(named(NO_TAG_BY_REFLECTION_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noTagByReflection, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_TAG_BY_REFLECTION_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noTagByReflection, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NO_STRING_DEFAULT_ALLOWED: readonly Allowed[] = [
  { name: "a constraint with no default", code: "type T<K extends string> = K;" },
  { name: "a default that names the set", code: 'type T<K extends string = "a"> = K;' },
];

const NO_STRING_DEFAULT_REFUSED: readonly Refused[] = [
  {
    name: "a string default",
    code: "type T<K extends string = string> = K;",
    errors: [{ message: /defaulted to string/u }],
  },
];

describe("no-string-default", () => {
  it.each(named(NO_STRING_DEFAULT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noStringDefault, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_STRING_DEFAULT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noStringDefault, each);

    // Assert
    expect(problem).toBeNull();
  });
});
