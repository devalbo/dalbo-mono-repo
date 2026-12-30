import { commitSchema, filePathSchema } from "dalbo-facts";
import { messageFreeTextSchema } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { keptAtLanding, landingsIn } from "#src/daily/testsKept/atLanding.ts";
import { recordOf } from "#src/daily/testsKept/record.ts";
import {
  landingTestsSchema,
  listedCommitSchema,
  repoRootSchema,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { kindNameSchema } from "#src/daily/kinds.ts";
import { listedReportSchema } from "#src/daily/testsListed.ts";

/** What a landing keeps and says, beside the last record, and the steps it's told by (slice-047f, Designs 5 and 8). */

const [FIRST, SECOND, THIRD] = [
  listedCommitSchema.parse("a".repeat(40)),
  listedCommitSchema.parse("b".repeat(40)),
  listedCommitSchema.parse("c".repeat(40)),
];
const ROOT = repoRootSchema.parse("/tmp/one");
const [ONE, TWO] = ["packages/one/tests/unit/a.test.ts", "packages/two/tests/unit/b.test.ts"];

const fileSchema = listedReportSchema.shape.testResults.element.shape;
type Names = readonly z.input<typeof fileSchema.assertionResults.element>["fullName"][];
/** Every unit test at a commit, by its file. */
const recordAt = (
  commit: typeof FIRST,
  files: Readonly<Record<z.input<typeof fileSchema.name>, Names>>,
) =>
  recordOf(
    commit,
    [
      {
        kind: kindNameSchema.parse("unit"),
        files: Object.entries(files).map(([path, names]) => ({
          name: fileSchema.name.parse(`${ROOT}/${path}`),
          tests: names.map((fullName) =>
            fileSchema.assertionResults.element.parse({ fullName, status: "skipped" }),
          ),
        })),
      },
    ],
    ROOT,
  );

/** The steps version control gives, newest first, as landings. */
const landed = (
  ...landings: readonly (readonly [
    commit: typeof FIRST,
    message: z.input<typeof messageFreeTextSchema>,
    ...files: Names,
  ])[]
) =>
  landingsIn(
    landings.map(([commit, message, ...files]) => ({
      commit: commitSchema.parse(commit),
      parents: [],
      message: messageFreeTextSchema.parse(message),
      files: files.map((file) => filePathSchema.parse(file)),
    })),
  );

const WAS = recordAt(FIRST, { [ONE]: ["a stays", "a goes"], [TWO]: ["b stays"] });
const NOW = recordAt(SECOND, { [ONE]: ["a stays"], [TWO]: ["b stays"] });

describe("a branch's own steps, as landings", () => {
  it("has each in its order, the first line of what it says, and the files it changed", () => {
    // Arrange
    const [spaced, accented] = ["a/two words.test.ts", "a/é.test.ts"];

    // Act
    const landings = landed(
      [THIRD, "slice-003 changes nothing: by itself"],
      [SECOND, "slice-002 lands a merge\n\nand says more\n", spaced, accented],
    );

    // Assert
    expect(landings).toStrictEqual([
      { commit: THIRD, subject: "slice-003 changes nothing: by itself", files: new Set() },
      {
        commit: SECOND,
        subject: "slice-002 lands a merge",
        files: new Set([spaced, accented]),
      },
    ]);
  });
});

describe("a landing beside the last record", () => {
  it("names a test gone, with the landing that changed its file and no other", () => {
    // Arrange
    const landings = landed([THIRD, "slice-003 of two", TWO], [SECOND, "slice-002 of one", ONE]);

    // Act
    const said = keptAtLanding(WAS, NOW, landings).lines;

    // Assert
    const at = said.findIndex((line) => line.includes("a goes"));
    expect(said[at]).toContain(ONE);
    expect(said[at + 1]).toMatch(/slice-002 of one.*bbbbbbb/u);
    expect(said.filter((line) => line.includes("slice-003 of two"))).toStrictEqual([]);
  });

  it("says each landing but the newest has no record of its own", () => {
    // Arrange
    const landings = landed(
      [SECOND, "slice-003 the newest", TWO],
      [THIRD, "slice-002 went by", TWO],
      [FIRST, "slice-001 went by too", TWO],
    );

    // Act
    const { lines } = keptAtLanding(WAS, WAS, landings);

    // Assert
    const unrecorded = lines.filter((line) => line.includes("no record of its own"));
    expect(unrecorded).toHaveLength(2);
    expect(unrecorded[0]).toMatch(/slice-002 went by.*ccccccc/u);
    expect(unrecorded[1]).toMatch(/slice-001 went by too.*aaaaaaa/u);
  });

  it("has every place's count, then and now, and doesn't ask for a hand-off", () => {
    // Arrange
    const none = landed();

    // Act
    const said = keptAtLanding(WAS, NOW, none).lines;

    // Assert
    expect(said).toContainEqual(expect.stringMatching(/packages\/one: unit 2, now 1/u));
    expect(said).toContainEqual(expect.stringMatching(/packages\/two: unit 1, now 1/u));
    expect(said.join("\n")).not.toContain("hand-off");
  });
});

describe("a landing's first line", () => {
  it("has how many tests there are, at which commit, and when they were last kept", () => {
    // Arrange
    const none = landed();

    // Act
    const [first] = keptAtLanding(WAS, NOW, none).lines;

    // Assert
    expect(first).toMatch(/\b2 tests at bbbbbbbb\b.*\baaaaaaaa\b/u);
  });

  it("says none were kept, where it's the first there is, and nothing's gone", () => {
    // Arrange
    const names = Array.from({ length: 1234 }, (_, at) => `test ${at}`);
    const many = recordAt(FIRST, { [ONE]: names });

    // Act
    const { landing, lines } = keptAtLanding(null, many, landed());

    // Assert
    expect(lines[0]).toMatch(/1,234 tests at aaaaaaaa.*none were kept/u);
    expect(landing).toMatchObject({ before: null, compared: { gone: [], added: 1234 } });
  });
});

describe("what's kept of a landing beside the last record", () => {
  it("is its own commit, the one before, its counts and what's gone", () => {
    // Arrange
    const landings = landed([SECOND, "slice-002 of one", ONE]);

    // Act
    const { landing } = keptAtLanding(WAS, NOW, landings);

    // Assert
    expect(landingTestsSchema.parse(landing)).toStrictEqual(landing);
    expect(landing).toMatchObject({
      commit: SECOND,
      before: FIRST,
      compared: { gone: [{ file: ONE, tests: [{ name: "a goes" }] }], added: 0 },
    });
    expect(landing.counts.map(({ many }) => many)).toStrictEqual([1, 1]);
  });
});
