import { describe, expect, it } from "vitest";
import { fieldsOf, KIND_NAMES } from "../../../shared-test/rows/kindFields.ts";
import { KINDS } from "../../../src/kinds/all.ts";

/** A pattern that bounds its text's length: no `*` or `+` in it. */
const boundedPattern = (pattern: string | undefined) =>
  pattern !== undefined && !/[*+]/u.test(pattern);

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
});
