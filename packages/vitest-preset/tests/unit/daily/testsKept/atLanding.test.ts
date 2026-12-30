import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  keptAtLanding,
  LANDING_MARK,
  landingsIn,
  landingsLogSchema,
} from "#src/daily/testsKept/atLanding.ts";
import { recordOf } from "#src/daily/testsKept/record.ts";
import {
  landingTestsSchema,
  listedCommitSchema,
  repoRootSchema,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { kindNameSchema } from "#src/daily/kinds.ts";
import { listedReportSchema } from "#src/daily/testsListed.ts";

/** What a landing keeps and says, beside the last record, and git's log read for it (slice-047f, Designs 5 and 8). */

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

/** Git's log as it writes one with `--name-only`: a landing's files after an empty line, and nothing more for one with none. */
const logOf = (
  ...landings: readonly (readonly [
    commit: typeof FIRST,
    subject: z.input<typeof landingsLogSchema>,
    ...files: Names,
  ])[]
) =>
  landingsIn(
    landingsLogSchema.parse(
      landings
        .map(([commit, subject, ...files]) => {
          const changed = files.length === 0 ? "" : `\n${files.join("\n")}\n`;
          return `${LANDING_MARK}${commit} ${subject}\n${changed}`;
        })
        .join(""),
    ),
  );

const WAS = recordAt(FIRST, { [ONE]: ["a stays", "a goes"], [TWO]: ["b stays"] });
const NOW = recordAt(SECOND, { [ONE]: ["a stays"], [TWO]: ["b stays"] });

describe("git's log, read as landings", () => {
  it("is none where there's nothing since", () => {
    // Arrange
    const empty = landingsLogSchema.parse("");

    // Act
    const landings = landingsIn(empty);

    // Assert
    expect(landings).toStrictEqual([]);
  });

  it("has each in git's order, its subject whole, and the files it changed", () => {
    // Arrange
    const [spaced, accented] = ["a/two words.test.ts", "a/é.test.ts"];

    // Act
    const landings = logOf(
      [THIRD, "slice-003 changes nothing: by itself"],
      [SECOND, "slice-002 lands a merge", spaced, accented],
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

  it("refuses one that isn't a commit", () => {
    // Arrange
    const log = landingsLogSchema.parse(`${LANDING_MARK}warning: not a commit\n`);

    // Act
    const reading = () => landingsIn(log);

    // Assert
    expect(reading).toThrow("must match pattern");
  });
});

describe("a landing beside the last record", () => {
  it("names a test gone, with the landing that changed its file and no other", () => {
    // Arrange
    const landings = logOf([THIRD, "slice-003 of two", TWO], [SECOND, "slice-002 of one", ONE]);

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
    const landings = logOf(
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
    const none = logOf();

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
    const none = logOf();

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
    const { landing, lines } = keptAtLanding(null, many, logOf());

    // Assert
    expect(lines[0]).toMatch(/1,234 tests at aaaaaaaa.*none were kept/u);
    expect(landing).toMatchObject({ before: null, compared: { gone: [], added: 1234 } });
  });
});

describe("what's kept of a landing beside the last record", () => {
  it("is its own commit, the one before, its counts and what's gone", () => {
    // Arrange
    const landings = logOf([SECOND, "slice-002 of one", ONE]);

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
