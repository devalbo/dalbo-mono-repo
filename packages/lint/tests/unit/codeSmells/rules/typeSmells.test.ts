/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/typeSmells.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { smelly } from "#tests/helpers/smelly.ts";
import { describe, expect, it } from "vitest";
import {
  anyRule,
  asConstRule,
  castRule,
  looseShapeRule,
  nonNullRule,
  satisfiesRule,
  unknownRule,
  untypedArgumentRule,
} from "#src/codeSmells/rules/typeSmells.ts";

/**
 * code-smells' rules on types (src/codeSmells/rules/typeSmells.ts): each reports every site of
 * its smell, and nothing that only looks like one.
 */

const UNKNOWN_ALLOWED: readonly Allowed[] = [
  { name: "a Record<string, unknown>, loose-shape's", code: "type R = Record<string, unknown>;" },
  { name: "another of zod's schemas", code: "const s = z.string();" },
  { name: "a call on another object", code: "const s = y.unknown();" },
  { name: "a call of a function", code: "const s = unknown();" },
];

const UNKNOWN_REFUSED: readonly Refused[] = [
  smelly("unknown in a parameter and a return", "const f = (x: unknown): unknown => x;", 2),
  smelly("unknown in a type argument", "type M = Map<number, unknown>;", 1),
  smelly("z.unknown()", "const s = z.unknown();", 1),
];

describe("unknown", () => {
  it.each(named(UNKNOWN_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(unknownRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(UNKNOWN_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(unknownRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const ANY_ALLOWED: readonly Allowed[] = [{ name: "a named type", code: "type A = Thing;" }];

const ANY_REFUSED: readonly Refused[] = [
  smelly("any in a parameter", "const f = (x: any): void => {};", 1),
];

describe("any", () => {
  it.each(named(ANY_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(anyRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(ANY_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(anyRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const SATISFIES_ALLOWED: readonly Allowed[] = [{ name: "an annotation", code: "const x: T = {};" }];

const SATISFIES_REFUSED: readonly Refused[] = [smelly("satisfies", "const x = {} satisfies T;", 1)];

describe("satisfies", () => {
  it.each(named(SATISFIES_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(satisfiesRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(SATISFIES_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(satisfiesRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const CAST_ALLOWED: readonly Allowed[] = [
  { name: "as const", code: "const x = [1] as const;" },
  { name: "<const>", code: "const x = <const>[1];" },
];

const CAST_REFUSED: readonly Refused[] = [
  smelly("an as cast", "const x = y as T;", 1),
  smelly("an angle-bracket cast", "const x = <T>y;", 1),
  smelly("a cast to a qualified name", "const x = y as z.T;", 1),
];

describe("cast", () => {
  it.each(named(CAST_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(castRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(CAST_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(castRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const AS_CONST_ALLOWED: readonly Allowed[] = [
  { name: "a cast", code: "const x = y as T;" },
  { name: "an angle-bracket cast", code: "const x = <T>y;" },
];

const AS_CONST_REFUSED: readonly Refused[] = [
  smelly("as const", "const x = [1] as const;", 1),
  smelly("<const>", "const x = <const>[1];", 1),
];

describe("as-const", () => {
  it.each(named(AS_CONST_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(asConstRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(AS_CONST_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(asConstRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NON_NULL_ALLOWED: readonly Allowed[] = [
  { name: "an optional chain", code: "const x = y?.z;" },
];

const NON_NULL_REFUSED: readonly Refused[] = [smelly("a non-null !", "const x = y!.z;", 1)];

describe("non-null", () => {
  it.each(named(NON_NULL_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(nonNullRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NON_NULL_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(nonNullRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const LOOSE_SHAPE_ALLOWED: readonly Allowed[] = [
  { name: "a record of numbers", code: "type R = Record<string, number>;" },
  { name: "a record keyed by a brand", code: "type R = Record<Key, unknown>;" },
  { name: "a map", code: "type M = Map<string, unknown>;" },
  { name: "a bare Record", code: "type R = Record;" },
  { name: "a qualified name", code: "type R = a.Record<string, unknown>;" },
];

const LOOSE_SHAPE_REFUSED: readonly Refused[] = [
  smelly("Record<string, unknown>", "type R = Record<string, unknown>;", 1),
  smelly("object as a type", "const f = (x: object): void => {};", 1),
];

describe("loose-shape", () => {
  it.each(named(LOOSE_SHAPE_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(looseShapeRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(LOOSE_SHAPE_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(looseShapeRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const UNTYPED_ARGUMENT_ALLOWED: readonly Allowed[] = [
  { name: "a named type", code: "const f = (options: Options) => options;" },
  { name: "an object type in an alias", code: "type O = { readonly cwd: Path };" },
  { name: "an object type in a variable", code: "const o: { readonly n: N } = { n };" },
  { name: "an object type returned", code: "function f(): { readonly n: N } { return { n }; }" },
  { name: "an object type in a field", code: "interface A { readonly o: { readonly n: N } }" },
];

const UNTYPED_ARGUMENT_REFUSED: readonly Refused[] = [
  smelly("a parameter", "const f = (options: { readonly cwd: Path }) => options;", 1),
  smelly("a destructured one", "function f({ cwd }: { readonly cwd: Path }) { return cwd; }", 1),
  smelly("one with a default", "const f = ({ cwd }: { readonly cwd?: P } = {}) => cwd;", 1),
  smelly("one in an intersection", "const f = (o: Base & { readonly n: N }) => o;", 1),
  smelly("a callback's", "type F = (o: { readonly n: N }) => void;", 1),
];

describe("untyped-argument", () => {
  it.each(named(UNTYPED_ARGUMENT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(untypedArgumentRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(UNTYPED_ARGUMENT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(untypedArgumentRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});
