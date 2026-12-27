/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/closedSetsPlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import {
  noBareBrand,
  noEnumAsPattern,
  noPlainSchemaLeaf,
} from "#src/plugins/closedSets/closedSetsSchemas.ts";
import type { SourceText } from "#src/plugins/syntax.ts";

/** The closed-set lint rules on zod's schemas (src/plugins/closedSets/closedSetsSchemas.ts): each parsed and run by oxlint on TypeScript it lets by, and refuses. */

/** `source` in a module that imports zod as `z`. */
const withZod = (source: SourceText): SourceText => `import { z } from "zod";\n${source}`;

const NO_PLAIN_SCHEMA_LEAF_ALLOWED: readonly Allowed[] = [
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
];

const NO_PLAIN_SCHEMA_LEAF_REFUSED: readonly Refused[] = [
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
];

describe("no-plain-schema-leaf", () => {
  it.each(named(NO_PLAIN_SCHEMA_LEAF_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noPlainSchemaLeaf, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_PLAIN_SCHEMA_LEAF_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noPlainSchemaLeaf, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NO_ENUM_AS_PATTERN_ALLOWED: readonly Allowed[] = [
  { name: "a real pattern", code: String.raw`const s = z.string().regex(/^[\w-]{22}$/u);` },
  { name: "a pattern made at run time", code: "const s = z.string().regex(pattern);" },
  { name: "a list as a string, not a regex", code: 'const s = z.string().regex("^(a|b)$");' },
  { name: "another method", code: "const s = z.string().match(/^(a|b)$/u);" },
  { name: "a computed member", code: 'const s = z.string()["regex"](/^(a|b)$/u);' },
];

const NO_ENUM_AS_PATTERN_REFUSED: readonly Refused[] = [
  {
    name: "a list of words",
    code: "const s = z.string().regex(/^(won|lost|drew)$/u);",
    errors: [{ message: /only lists words/u }],
  },
];

describe("no-enum-as-pattern", () => {
  it.each(named(NO_ENUM_AS_PATTERN_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noEnumAsPattern, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_ENUM_AS_PATTERN_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noEnumAsPattern, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NO_BARE_BRAND_ALLOWED: readonly Allowed[] = [
  { name: "a brand made with branded", code: 'const tag = branded("Tag", z.string()).schema();' },
  {
    name: "a brand made with defaultBranded",
    code: 'const tag = defaultBranded("Tag", z.string()).schema();',
  },
  { name: "a brand read off an object", code: "const name = schema.brand;" },
  { name: "a computed member", code: 'const tag = z.string()["brand"]();' },
  { name: "a plain call", code: "const tag = brand(z.string());" },
];

const NO_BARE_BRAND_REFUSED: readonly Refused[] = [
  {
    name: "a type-only brand",
    code: 'const tag = z.string().regex(/^t-/u).brand<"Tag">();',
    errors: [{ message: /brands the type only/u }],
  },
];

describe("no-bare-brand", () => {
  it.each(named(NO_BARE_BRAND_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noBareBrand, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_BARE_BRAND_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noBareBrand, each);

    // Assert
    expect(problem).toBeNull();
  });
});
