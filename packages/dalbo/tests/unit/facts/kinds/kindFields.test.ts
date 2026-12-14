import { maxMutationSize } from "@evolu/common";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { KINDS, type Kinds } from "../../../../src/facts/kinds/all.ts";

const KIND_NAMES = Object.keys(KINDS).filter((name): name is keyof Kinds => name in KINDS);

/** A field's JSON Schema, as much as these tests read of it. */
const jsonFieldSchema = z
  .object({
    type: z.union([z.string(), z.array(z.string())]).optional(),
    anyOf: z.array(z.object({ type: z.string() }).loose()).optional(),
    enum: z.array(z.string()).optional(),
    maxLength: z.number().optional(),
    pattern: z.string().optional(),
    brand: z.string().optional(),
  })
  .loose();
type JsonField = z.output<typeof jsonFieldSchema>;

/** Each field of a kind, by name, its JSON Schema with null taken off. */
const fieldsOf = (kind: keyof Kinds): readonly (readonly [string, JsonField])[] =>
  Object.entries(KINDS[kind].shape).map(([name, field]) => {
    const json = jsonFieldSchema.parse(z.toJSONSchema(field, { io: "input" }));
    return [name, jsonFieldSchema.parse(json.anyOf?.[0] ?? json)] as const;
  });

/** A pattern that bounds its text's length: no `*` or `+` in it. */
const boundedPattern = (pattern: string | undefined) =>
  pattern !== undefined && !/[*+]/u.test(pattern);

/** The most bytes a field's value takes, as Evolu measures: three a character, sixteen a number. */
const mostBytesOf = ([name, json]: readonly [string, JsonField]): number => {
  const longest =
    json.enum?.reduce((most, value) => Math.max(most, value.length), 0) ?? json.maxLength ?? 64;
  return name.length + (json.type === "string" ? longest * 3 : 16);
};

describe("the kinds' fields (slice-003a2a, V4)", () => {
  it("never take a column a store keeps for itself", () => {
    const own = ["id", "author", "type", "createdAt", "updatedAt", "isDeleted", "ownerId"];
    for (const kind of KIND_NAMES) {
      expect(
        Object.keys(KINDS[kind].shape).filter((field) => own.includes(field)),
        kind,
      ).toEqual([]);
    }
  });

  it("hold a repo's name in repoNamed alone: every other kind names its repo by its id", () => {
    const naming = KIND_NAMES.filter((kind) => "repoName" in KINDS[kind].shape);
    expect(naming).toEqual(["repoNamed"]);
  });
});

describe("the kinds' text (slice-003a2a, V5)", () => {
  it("is bounded, every field of it: a maximum, an enum's values, or a pattern of a fixed length", () => {
    for (const kind of KIND_NAMES) {
      const unbounded = fieldsOf(kind)
        .filter(([, json]) => json.type === "string" && json.enum === undefined)
        .filter(([, json]) => json.maxLength === undefined && !boundedPattern(json.pattern))
        .map(([name]) => name);
      expect(unbounded, kind).toEqual([]);
    }
  });

  it("fits Evolu's mutation at its longest, each kind's row with every field at its maximum", () => {
    for (const kind of KIND_NAMES) {
      const bytes = fieldsOf(kind).reduce((sum, field) => sum + mostBytesOf(field), 0);
      expect(bytes, kind).toBeLessThan(maxMutationSize / 2);
    }
  });
});
