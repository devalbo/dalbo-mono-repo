import { statSync } from "node:fs";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { COLLECTIONS_TO_CLEAR, PARAMETERS_TO_CLEAR } from "#src/lint/readonlyTypes.ts";
import { plantedTypesSchema, typesLinted } from "#tests/helpers/fences/typesLinted.ts";

/**
 * What a function is given, it can't change (slice-040a): each kind of type planted in a section that's clear, and linted by
 * the repo's own config; and the sections still to be cleared, each let off its own rule alone.
 */

/** Its tests start oxlint (slice-031h). */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
/** A section that was cleared first, and has no block. */
const CLEAR = "packages/limits/src/planted.ts";

const REFUSED = [
  { what: "a list", as: ["parameter"], code: "export const f = (a: unknown[]) => a.length;" },
  { what: "an object", as: ["parameter"], code: "export const f = (a: { b: unknown }) => a.b;" },
  {
    what: "a nested object",
    as: ["parameter"],
    code: "export const f = (a: { readonly b: { c: unknown } }) => a.b.c;",
  },
  {
    what: "a list in a schema's own output",
    as: ["parameter"],
    code: 'import { z } from "zod";\nconst s = z.object({ a: z.array(z.unknown()) });\nexport const f = (a: z.output<typeof s>) => a.a;',
  },
  {
    what: "one of ours called as Node's is",
    as: ["parameter"],
    code: "interface Buffer { b: unknown }\nexport const f = (a: Buffer) => a.b;",
  },
  {
    what: "a Map",
    as: ["collection"],
    code: "export const f = (a: Map<unknown, unknown>) => a.size;",
  },
  {
    what: "a Set in a field",
    as: ["collection"],
    code: "export interface A { readonly b: Set<unknown> }",
  },
];

const LET_BY = [
  {
    what: "a branded text",
    code: 'import { z } from "zod";\nconst s = z.string().brand("A");\nexport const f = (a: z.output<typeof s>) => a.length;',
  },
  {
    what: "a readonly list of branded texts, whose brand is a field that isn't readonly",
    code: 'import { z } from "zod";\nconst s = z.string().brand("A");\nexport const f = (a: readonly z.output<typeof s>[]) => a.length;',
  },
  {
    what: "a zod object's schema, as any schema is",
    code: 'import type { z } from "zod";\nexport const f = (a: z.ZodObject) => a.type;',
  },
  { what: "a readonly list", code: "export const f = (a: readonly unknown[]) => a.length;" },
  { what: "a readonly object", code: "export const f = (a: { readonly b: unknown }) => a.b;" },
  {
    what: "a schema's Inferred output",
    code: 'import type { Inferred } from "dalbo-brands";\nimport { z } from "zod";\nconst s = z.object({ a: z.array(z.unknown()) });\nexport const f = (a: Inferred<typeof s>) => a.a.length;',
  },
  {
    what: "a field of a mapped type, which the rule can't see: reviews hold it",
    code: 'export const f = (a: Record<"b", unknown>) => a.b;',
  },
  { what: "JavaScript's own Date", code: "export const f = (a: Date) => a.getTime();" },
  {
    what: "a new Map filled, and given back as readonly",
    code: "export const f = (a: unknown): ReadonlyMap<unknown, unknown> => {\n  const b = new Map<unknown, unknown>();\n  b.set(a, a);\n  return b;\n};",
  },
];

describe("a type that can be changed", () => {
  it("is refused, planted, and one that can't be is let by", async () => {
    // Arrange
    const rows = [...REFUSED, ...LET_BY.map((row) => ({ ...row, as: [] }))];

    // Act
    const refused = await typesLinted(
      rows.map(({ code }) => plantedTypesSchema.parse({ at: CLEAR, code })),
    );

    // Assert
    expect(rows.map(({ what }, index) => ({ what, as: refused[index] }))).toStrictEqual(
      rows.map(({ what, as }) => ({ what, as })),
    );
  });
});

/** What a section is refused as: each rule but those it's still let off. */
const refusedIn = (section: (typeof PARAMETERS_TO_CLEAR)[number]) => [
  ...(PARAMETERS_TO_CLEAR.includes(section) ? [] : ["parameter"]),
  ...(COLLECTIONS_TO_CLEAR.includes(section) ? [] : ["collection"]),
];

describe("the sections still to be cleared", () => {
  const sections = [...new Set([...PARAMETERS_TO_CLEAR, ...COLLECTIONS_TO_CLEAR])];

  it("are each let off the rules it's listed for, and no other", async () => {
    // Arrange
    const code = "export const f = (a: unknown[], b: Map<unknown, unknown>) => [a, b];";

    // Act
    const refused = await typesLinted(
      sections.map((section) => plantedTypesSchema.parse({ at: `${section}/planted.ts`, code })),
    );

    // Assert
    expect(sections.map((section, index) => ({ section, as: refused[index] }))).toStrictEqual(
      sections.map((section) => ({ section, as: refusedIn(section) })),
    );
  });

  it.each([
    { list: "PARAMETERS_TO_CLEAR", listed: PARAMETERS_TO_CLEAR },
    { list: "COLLECTIONS_TO_CLEAR", listed: COLLECTIONS_TO_CLEAR },
  ])("are each one folder that's there, once and in order, in $list", ({ listed }) => {
    // Act
    const there = listed.filter((section) => statSync(join(ROOT, section)).isDirectory());

    // Assert
    expect(there).toStrictEqual([...new Set(listed)].toSorted());
  });
});
