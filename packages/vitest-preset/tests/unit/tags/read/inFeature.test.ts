import { describe, expect, it } from "vitest";
import { taggedInFeature } from "#src/tags/read/inFeature.ts";
import { carrying, FEATURE, fileAt, parseTo, textOf, titled } from "#tests/helpers/tagged.ts";

/** A feature's tags, by what each is on (slice-031f, TAG-02); real text is dalbo's TAG-06, with quickpickle's parser. */

const FILE = fileAt("docs/dalbo/features/a.feature");
const read = (parse: Parameters<typeof taggedInFeature>[2]) =>
  taggedInFeature(FILE, textOf("Feature: a"), parse);

/** What's read of one thing, its tags all on the line above it. */
const said = (one: ReturnType<typeof carrying>, tagLine: Parameters<typeof carrying>[1]) => ({
  file: FILE,
  ...one,
  tags: one.tags.map(({ tag }) => ({ tag, line: tagLine })),
});
const failing = (error: Error) => () => {
  throw error;
};

describe("a feature's tags", () => {
  it("are read on it, a rule, a scenario and its examples, each with its title and what it's under", () => {
    // Act, Assert
    expect(read(parseTo(FEATURE))).toStrictEqual({
      is: "read",
      tagged: [
        said(titled(carrying("feature", 2, ["slice:012d"], []), "a"), 1),
        said(titled(carrying("scenario", 7, ["test-id:AB-01"], [2]), "one"), 6),
        said(titled(carrying("rule", 12, ["store-setup:none"], [2]), "a rule"), 11),
        said(titled(carrying("scenario", 15, ["command:label"], [2, 12]), "two"), 14),
        said(carrying("examples", 19, ["test-id:AB-02"], [2, 12, 15]), 18),
        said(carrying("examples", 24, [], [2, 12, 15]), 23),
      ],
      notRead: [],
    });
  });

  it("are none in a file with no feature", () => {
    // Act, Assert
    expect(read(parseTo())).toStrictEqual({ is: "read", tagged: [], notRead: [] });
  });

  it("aren't read where it doesn't parse, and the line is said where the parser says it", () => {
    // Arrange
    const located = Object.assign(new Error("(3:1)"), { errors: [{ location: { line: 3 } }] });

    // Act, Assert
    expect(read(failing(located))).toStrictEqual({ is: "does-not-parse", line: 3 });
    expect(read(failing(new Error("no")))).toStrictEqual({ is: "does-not-parse", line: null });
  });
});
