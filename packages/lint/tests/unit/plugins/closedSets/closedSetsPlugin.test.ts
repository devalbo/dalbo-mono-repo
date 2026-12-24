/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/closedSetsPlugin.test.ts at 7ce6e0de0. */
import {
  noBareBrand,
  noBareClosedName,
  noBareNumericName,
  noEnumAsPattern,
  noPlainSchemaLeaf,
  noStringDefault,
  noTagByReflection,
  noUntypedLiteralCollection,
} from "@brute-force-games/game-testing/lint";
// @vitest-environment node
import { RuleTester } from "oxlint/plugins-dev";

/**
 * The closed-set lint rules (scripts/lint/closedSetsPlugin.ts; docs/design-notes/
 * closed-set-checks.md, check B), through oxlint's own `RuleTester`: each rule parsed and run by
 * oxlint on valid and invalid TypeScript. Each case is a Vitest test.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

/** `source` in a module that imports zod as `z`. */
const withZod = (source: string): string => `import { z } from "zod";\n${source}`;

tester.run("no-plain-schema-leaf", noPlainSchemaLeaf, {
  valid: [
    {
      name: "an enum and a literal",
      code: withZod('const s = z.object({ k: z.enum(["a", "b"]), v: z.literal(1) });'),
    },
    {
      name: "a count",
      code: withZod('const turns = counted("turns", z.number().int().nonnegative());'),
    },
    {
      name: "a brand",
      code: withZod('const tag = branded("Tag", z.string().regex(/^t-/u)).schema();'),
    },
    {
      name: "a brand on the app registry",
      code: withZod('const tag = defaultBranded("Tag", z.string().regex(/^t-/u)).schema();'),
    },
    { name: "a format", code: withZod("const id = z.uuid();") },
    { name: "a member of another object", code: withZod("const s = y.string();") },
    { name: "a computed member", code: withZod('const s = z["string"]();') },
    { name: "a z that isn't zod", code: "const s = z.string();" },
    {
      name: "a z from another module",
      code: 'import { z } from "not-zod";\nconst s = z.string();',
    },
    {
      name: "another name from zod",
      code: 'import { ZodType } from "zod";\nconst s = ZodType.string();',
    },
  ],
  invalid: [
    {
      name: "a plain string",
      code: withZod("const s = z.object({ note: z.string() });"),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "a plain number, refined",
      code: withZod("const n = z.number().int().min(1);"),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "a plain string inside another call",
      code: withZod("const s = z.array(z.string());"),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "a plain string in an object a brand wraps",
      code: withZod('const s = branded("X", z.object({ a: z.string() })).schema();'),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "a plain string in an object a count wraps",
      code: withZod('const s = counted("x", z.number().pipe(z.string()));'),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "a plain int",
      code: withZod("const n = z.int();"),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "a coerced number",
      code: withZod("const n = z.coerce.number();"),
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "zod under another name",
      code: 'import { z as zod } from "zod";\nconst s = zod.string();',
      errors: [{ message: /closed set left open/u }],
    },
    {
      name: "zod as a namespace",
      code: 'import * as zz from "zod";\nconst s = zz.string();',
      errors: [{ message: /closed set left open/u }],
    },
  ],
});

tester.run("no-bare-closed-name", noBareClosedName, {
  valid: [
    { name: "a typed kind", code: 'type T = { kind: "a" | "b" };' },
    { name: "free text under a closed name", code: "type T = { why: FreeText };" },
    { name: "a string under another name", code: "function f(note: string): void {}" },
    { name: "an unannotated parameter", code: "const f = (kind) => kind;" },
    { name: "a computed property", code: 'type T = { ["kind"]: string };' },
    { name: "a name that only ends like a closed one", code: "type T = { prototype: string };" },
    { name: "a typed kind that may be null", code: 'type T = { kind: "a" | "b" | null };' },
    { name: "a list of a typed kind", code: "type T = { kind: readonly Kind[] };" },
    { name: "a generic of something else", code: "type T = { kind: Promise<string> };" },
  ],
  invalid: [
    {
      name: "prose left a bare string",
      code: "type Dispute = { reason: string };",
      errors: [{ message: /`reason` is prose/u }],
    },
    {
      name: "a closed name the old list missed",
      code: "function f(stage: string): void {}",
      errors: [{ message: /`stage` names a closed set/u }],
    },
    {
      name: "a camelCase id",
      code: "type T = { writerId: string };",
      errors: [{ message: /`writerId` names a closed set/u }],
    },
    {
      name: "a closed name that may be null",
      code: "type T = { kind: string | null };",
      errors: [{ message: /`kind` names a closed set/u }],
    },
    {
      name: "an optional closed name",
      code: "type T = { code?: string | undefined };",
      errors: [{ message: /`code` names a closed set/u }],
    },
    {
      name: "a list under a closed name",
      code: "type T = { kind: readonly string[] };",
      errors: [{ message: /`kind` names a closed set/u }],
    },
    {
      name: "an Array under a closed name",
      code: "function f(seat: Array<string>): void {}",
      errors: [{ message: /`seat` names a closed set/u }],
    },
    {
      name: "a ReadonlyArray under prose",
      code: "type T = { why: ReadonlyArray<string> };",
      errors: [{ message: /`why` is prose/u }],
    },
    {
      name: "a property",
      code: "interface Seen { hash: string }",
      errors: [{ message: /`hash` names a closed set/u }],
    },
    {
      name: "a parameter",
      code: "function f(seat: string): void {}",
      errors: [{ message: /`seat` names a closed set/u }],
    },
  ],
});

tester.run("no-untyped-literal-collection", noUntypedLiteralCollection, {
  valid: [
    { name: "a typed set", code: 'const s = new Set<Side>(["first", "second"]);' },
    { name: "a set of numbers", code: "const s = new Set([1, 2]);" },
    { name: "an empty set", code: "const s = new Set([]);" },
    { name: "a set of something else", code: "const s = new Set(sides);" },
    { name: "a map keyed by numbers", code: 'const m = new Map([[1, "a"]]);' },
    { name: "a map of empty pairs", code: "const m = new Map([[]]);" },
    { name: "another class", code: 'const w = new WeakSet(["a"]);' },
    { name: "a constructed class", code: 'const s = new (pick())(["a"]);' },
  ],
  invalid: [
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
  ],
});

tester.run("no-tag-by-reflection", noTagByReflection, {
  valid: [
    { name: "a tag read off a parsed value", code: 'const ok = value.kind === "a";' },
    { name: "a comparison that isn't equality", code: 'const ok = Reflect.get(x, "n") > "a";' },
    { name: "Reflect.get of a computed key", code: 'const ok = Reflect.get(x, key) === "a";' },
    { name: "Reflect.get with no key", code: 'const ok = Reflect.get(x) === "a";' },
    { name: "Reflect.get against a non-string", code: 'const ok = Reflect.get(x, "n") === 1;' },
  ],
  invalid: [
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
  ],
});

tester.run("no-string-default", noStringDefault, {
  valid: [
    { name: "a constraint with no default", code: "type T<K extends string> = K;" },
    { name: "a default that names the set", code: 'type T<K extends string = "a"> = K;' },
  ],
  invalid: [
    {
      name: "a string default",
      code: "type T<K extends string = string> = K;",
      errors: [{ message: /defaulted to string/u }],
    },
  ],
});

tester.run("no-enum-as-pattern", noEnumAsPattern, {
  valid: [
    { name: "a real pattern", code: String.raw`const s = z.string().regex(/^[\w-]{22}$/u);` },
    { name: "a pattern made at run time", code: "const s = z.string().regex(pattern);" },
    { name: "a list as a string, not a regex", code: 'const s = z.string().regex("^(a|b)$");' },
    { name: "another method", code: "const s = z.string().match(/^(a|b)$/u);" },
    { name: "a computed member", code: 'const s = z.string()["regex"](/^(a|b)$/u);' },
  ],
  invalid: [
    {
      name: "a list of words",
      code: "const s = z.string().regex(/^(won|lost|drew)$/u);",
      errors: [{ message: /only lists words/u }],
    },
  ],
});

tester.run("no-bare-brand", noBareBrand, {
  valid: [
    { name: "a brand made with branded", code: 'const tag = branded("Tag", z.string()).schema();' },
    {
      name: "a brand made with defaultBranded",
      code: 'const tag = defaultBranded("Tag", z.string()).schema();',
    },
    { name: "a brand read off an object", code: "const name = schema.brand;" },
    { name: "a computed member", code: 'const tag = z.string()["brand"]();' },
    { name: "a plain call", code: "const tag = brand(z.string());" },
  ],
  invalid: [
    {
      name: "a type-only brand",
      code: 'const tag = z.string().regex(/^t-/u).brand<"Tag">();',
      errors: [{ message: /brands the type only/u }],
    },
  ],
});

tester.run("no-bare-numeric-name", noBareNumericName, {
  valid: [
    { name: "a log place", code: "type T = { n: LogPlace };" },
    { name: "a count under another name", code: "type T = { turns: number };" },
    {
      name: "a version that may be unpublished",
      code: "type T = { version: RoomVersion | null };",
    },
    { name: "a string under a numeric name", code: "type T = { at: string };" },
    { name: "a computed property", code: 'type T = { ["n"]: number };' },
  ],
  invalid: [
    {
      name: "a bare place",
      code: "type T = { n: number };",
      errors: [{ message: /`n` is a place, version or seq/u }],
    },
    {
      name: "a bare version parameter",
      code: "function f(version: number): void {}",
      errors: [{ message: /`version` is a place, version or seq/u }],
    },
    {
      name: "a list of bare seqs",
      code: "type T = { seq: readonly number[] };",
      errors: [{ message: /`seq` is a place, version or seq/u }],
    },
  ],
});
