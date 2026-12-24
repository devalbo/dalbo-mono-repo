/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/typeSmells.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { RuleTester } from "oxlint/plugins-dev";
import {
  anyRule,
  asConstRule,
  castRule,
  looseShapeRule,
  nonNullRule,
  rawTypeRule,
  satisfiesRule,
  unknownRule,
  untypedArgumentRule,
} from "#src/ratchets/codeSmells/typeSmells.ts";

/**
 * code-smells' rules on types (src/ratchets/codeSmells/typeSmells.ts): each reports every site of
 * its smell, and nothing that only looks like one.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

/** A case reporting `sites` sites. */
const smelly = (name: string, source: string, sites: number) => ({
  name,
  code: source,
  errors: Array.from({ length: sites }, () => ({ message: /./u })),
});

tester.run("unknown", unknownRule, {
  valid: [
    { name: "a Record<string, unknown>, loose-shape's", code: "type R = Record<string, unknown>;" },
    { name: "another of zod's schemas", code: "const s = z.string();" },
    { name: "a call on another object", code: "const s = y.unknown();" },
    { name: "a call of a function", code: "const s = unknown();" },
  ],
  invalid: [
    smelly("unknown in a parameter and a return", "const f = (x: unknown): unknown => x;", 2),
    smelly("unknown in a type argument", "type M = Map<number, unknown>;", 1),
    smelly("z.unknown()", "const s = z.unknown();", 1),
  ],
});

tester.run("any", anyRule, {
  valid: [{ name: "a named type", code: "type A = Thing;" }],
  invalid: [smelly("any in a parameter", "const f = (x: any): void => {};", 1)],
});

tester.run("satisfies", satisfiesRule, {
  valid: [{ name: "an annotation", code: "const x: T = {};" }],
  invalid: [smelly("satisfies", "const x = {} satisfies T;", 1)],
});

tester.run("cast", castRule, {
  valid: [
    { name: "as const", code: "const x = [1] as const;" },
    { name: "<const>", code: "const x = <const>[1];" },
  ],
  invalid: [
    smelly("an as cast", "const x = y as T;", 1),
    smelly("an angle-bracket cast", "const x = <T>y;", 1),
    smelly("a cast to a qualified name", "const x = y as z.T;", 1),
  ],
});

tester.run("as-const", asConstRule, {
  valid: [
    { name: "a cast", code: "const x = y as T;" },
    { name: "an angle-bracket cast", code: "const x = <T>y;" },
  ],
  invalid: [
    smelly("as const", "const x = [1] as const;", 1),
    smelly("<const>", "const x = <const>[1];", 1),
  ],
});

tester.run("non-null", nonNullRule, {
  valid: [{ name: "an optional chain", code: "const x = y?.z;" }],
  invalid: [smelly("a non-null !", "const x = y!.z;", 1)],
});

tester.run("loose-shape", looseShapeRule, {
  valid: [
    { name: "a record of numbers", code: "type R = Record<string, number>;" },
    { name: "a record keyed by a brand", code: "type R = Record<Key, unknown>;" },
    { name: "a map", code: "type M = Map<string, unknown>;" },
    { name: "a bare Record", code: "type R = Record;" },
    { name: "a qualified name", code: "type R = a.Record<string, unknown>;" },
  ],
  invalid: [
    smelly("Record<string, unknown>", "type R = Record<string, unknown>;", 1),
    smelly("object as a type", "const f = (x: object): void => {};", 1),
  ],
});

tester.run("raw-type", rawTypeRule, {
  valid: [
    { name: "a brand", code: "const f = (path: FilePath): Count => count(path);" },
    { name: "a type argument", code: "const m = new Map<string, number>();" },
    { name: "a type alias", code: "type Name = string;" },
    { name: "a type alias by another name", code: "type Words = ReturnType<typeof String>;" },
    {
      name: "another function's return",
      code: "const f = (path: ReturnType<typeof join>) => path;",
    },
  ],
  invalid: [
    smelly("a parameter and a return", "const f = (path: string): number => 1;", 2),
    smelly("a field", "interface A { readonly n: number }", 1),
    smelly("a variable", "const s: string = t;", 1),
    smelly("past a union and a list", "const f = (s: readonly (string | undefined)[]) => s;", 1),
    smelly(
      "in a type argument, past a list and a union",
      "type Listed = () => Promise<readonly (string | undefined)[]>;",
      1,
    ),
    smelly("in each type argument", "const m: ReadonlyMap<string, number> = new Map();", 2),
    smelly("in a record's key", "interface A { readonly by: Record<string, Count> }", 1),
    smelly(
      "by another name, a parameter and a return",
      "const f = (s: ReturnType<typeof String>): ReturnType<typeof Number> => 1;",
      2,
    ),
    smelly("by another name, in a list", "const l: readonly ReturnType<typeof String>[] = [];", 1),
  ],
});

tester.run("untyped-argument", untypedArgumentRule, {
  valid: [
    { name: "a named type", code: "const f = (options: Options) => options;" },
    { name: "an object type in an alias", code: "type O = { readonly cwd: Path };" },
    { name: "an object type in a variable", code: "const o: { readonly n: N } = { n };" },
    { name: "an object type returned", code: "function f(): { readonly n: N } { return { n }; }" },
    { name: "an object type in a field", code: "interface A { readonly o: { readonly n: N } }" },
  ],
  invalid: [
    smelly("a parameter", "const f = (options: { readonly cwd: Path }) => options;", 1),
    smelly("a destructured one", "function f({ cwd }: { readonly cwd: Path }) { return cwd; }", 1),
    smelly("one with a default", "const f = ({ cwd }: { readonly cwd?: P } = {}) => cwd;", 1),
    smelly("one in an intersection", "const f = (o: Base & { readonly n: N }) => o;", 1),
    smelly("a callback's", "type F = (o: { readonly n: N }) => void;", 1),
  ],
});
