import { describe, expect, it } from "vitest";
import { fieldsOf, type JsonField, KIND_NAMES } from "#shared-test/rows/kindFields.ts";
import { KINDS } from "#src/kinds/all.ts";

/** A pattern that bounds its text's length: no `*` or `+` in it. */
const boundedPattern = ({ pattern }: JsonField) => pattern !== undefined && !/[*+]/u.test(pattern);

/** Text with no maximum, no enum's values and no pattern of a fixed length. */
const isUnbounded = (json: JsonField) =>
  json.type === "string" &&
  json.enum === undefined &&
  json.maxLength === undefined &&
  !boundedPattern(json);

describe("the kinds' fields (slice-003a2a, V4)", () => {
  it("never take a column a store keeps for itself", () => {
    // Arrange
    const own = new Set<ReturnType<typeof fieldsOf>[number][0]>([
      "id",
      "author",
      "type",
      "createdAt",
      "updatedAt",
      "isDeleted",
      "ownerId",
    ]);

    // Act, Assert
    for (const kind of KIND_NAMES) {
      expect(
        Object.keys(KINDS[kind].shape).filter((field) => own.has(field)),
        kind,
      ).toStrictEqual([]);
    }
  });

  it("hold a repo's name in repoNamed alone: every other kind names its repo by its id", () => {
    // Act
    const naming = KIND_NAMES.filter((kind) => Object.keys(KINDS[kind].shape).includes("repoName"));

    // Assert
    expect(naming).toStrictEqual(["repoNamed"]);
  });
});

describe("the kinds' text (slice-003a2a, V5)", () => {
  it("is bounded, every field of it: a maximum, an enum's values, or a pattern of a fixed length", () => {
    // Act, Assert
    for (const kind of KIND_NAMES) {
      const unbounded = fieldsOf(kind)
        .filter(([, json]) => isUnbounded(json))
        .map(([name]) => name);
      expect(unbounded, kind).toStrictEqual([]);
    }
  });
});
