import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { countsOf, filesIn, landingOf, recordOf } from "#src/daily/testsKept/record.ts";
import { placeOf } from "#src/daily/testsKept/place.ts";
import {
  landingTestsSchema,
  type ListedWithTags,
  listedCommitSchema,
  repoRootSchema,
  testsRecordSchema,
} from "#src/daily/testsKept/testsKept.contract.ts";
import { kindNameSchema } from "#src/daily/kinds.ts";
import { listedReportSchema } from "#src/daily/testsListed.ts";
import { testFileSchema, writtenTagSchema } from "#src/tags/tags.contract.ts";
import { compare, NOTHING } from "#tests/helpers/keptTests.ts";

/** Every test at a commit, from what Vitest lists, and what's kept of a landing (slice-047f, Designs 5, 7 and 8). */

const [FIRST, SECOND] = [
  listedCommitSchema.parse("a".repeat(40)),
  listedCommitSchema.parse("b".repeat(40)),
];
const ROOT = repoRootSchema.parse("/tmp/one");
const fileSchema = listedReportSchema.shape.testResults.element.shape;
const testSchema = fileSchema.assertionResults.element;

type Names = readonly (readonly [
  name: z.input<typeof testSchema>["fullName"],
  ...tags: readonly z.input<typeof writtenTagSchema>[],
])[];
/** One file of a kind, as a listing has it, in the folder it was made in. */
const listed = (
  kind: z.input<typeof kindNameSchema>,
  path: z.input<typeof testFileSchema>,
  names: Names,
  root: typeof ROOT,
): ListedWithTags => ({
  kind: kindNameSchema.parse(kind),
  files: [
    {
      name: fileSchema.name.parse(`${root}/${path}`),
      tests: names.map(([fullName, ...tags]) => ({
        ...testSchema.parse({ fullName, status: "skipped" }),
        tags: tags.map((tag) => writtenTagSchema.parse(tag)),
      })),
    },
  ],
});
const UNIT = "packages/dalbo/tests/unit/a.test.ts";
const FEATURE = "docs/dalbo/features/a.feature";

describe("the record of every test at a commit", () => {
  it("has each with its level, first run and stores, its trailing tags off its name", () => {
    // Arrange
    const names: Names = [
      ["a one"],
      ["a two (@test-phase:daily+ @store-setup:each)", "test-phase:daily+", "store-setup:each"],
    ];

    // Act
    const record = recordOf(FIRST, [listed("unit", UNIT, names, ROOT)], ROOT);

    // Assert
    expect(testsRecordSchema.parse(record)).toStrictEqual(record);
    expect(record.commit).toBe(FIRST);
    expect(filesIn(record)).toStrictEqual([
      {
        file: UNIT,
        tests: [
          { name: "a one", type: "unit", runs: "check+", setup: "any" },
          { name: "a two", type: "unit", runs: "daily+", setup: "each" },
        ],
      },
    ]);
  });

  it("has a feature's scenario once, though four projects list it, and as integration", () => {
    // Arrange
    const once = listed("scenarios", FEATURE, [["a one"]], ROOT);

    // Act
    const record = recordOf(FIRST, [once, once, once, once], ROOT);

    // Assert
    expect(filesIn(record)).toStrictEqual([
      {
        file: FEATURE,
        tests: [{ name: "a one", type: "integration", runs: "check+", setup: "any" }],
      },
    ]);
  });
});

describe("the files in a record", () => {
  it("has two of one name in a file twice", () => {
    // Arrange
    const twice = listed("unit", UNIT, [["a one"], ["a one"]], ROOT);

    // Act
    const record = recordOf(FIRST, [twice], ROOT);

    // Assert
    expect(filesIn(record).flatMap(({ tests }) => tests)).toHaveLength(2);
  });

  it("has every package's files of a kind, and a stress case as the daily's", () => {
    // Arrange
    const FACTS = "packages/facts/tests/unit/b.test.ts";
    const STRESS = "docs/dalbo/features/stress/s.feature";
    const listing = [
      listed("unit", UNIT, [["a one"]], ROOT),
      listed("unit", FACTS, [["b one"]], ROOT),
      listed("stress", STRESS, [["s one"]], ROOT),
    ];

    // Act
    const files = filesIn(recordOf(FIRST, listing, ROOT));

    // Assert
    expect(files.map(({ file }) => file).toSorted()).toStrictEqual(
      [FACTS, STRESS, UNIT].toSorted(),
    );
    expect(files.find(({ file }) => file === STRESS)?.tests).toMatchObject([
      { type: "stress", runs: "daily+" },
    ]);
  });
});

describe("a record beside another", () => {
  it("is the same from another folder: nothing moved, nothing gone", () => {
    // Arrange
    const elsewhere = repoRootSchema.parse("/private/tmp/two");
    const names: Names = [["a one"], ["a two"]];

    // Act
    const was = filesIn(recordOf(FIRST, [listed("unit", UNIT, names, ROOT)], ROOT));
    const now = filesIn(recordOf(SECOND, [listed("unit", UNIT, names, elsewhere)], elsewhere));

    // Assert
    expect(now).toStrictEqual(was);
    expect(compare(was, now)).toStrictEqual(NOTHING);
  });
});

describe("a record kept before the kinds were folded (slice-047g)", () => {
  it("has its seams' tests as integration's, their run too", () => {
    // Arrange
    const test = { name: "a one", type: "seams", runs: "check+", setup: "any" };
    const files = [{ file: "packages/dalbo/tests/seams/a.test.ts", tests: [test] }];

    // Act
    const record = testsRecordSchema.parse({
      format: 1,
      commit: FIRST,
      kinds: [{ kind: "seams", files }],
    });

    // Assert
    expect(record.kinds[0]?.kind).toBe("integration");
    expect(filesIn(record)[0]?.tests).toStrictEqual([{ ...test, type: "integration" }]);
  });

  it("has a landing's count of them as integration's", () => {
    // Arrange
    const count = { place: "packages/dalbo", type: "seams", runs: "check+", many: 104 };

    // Act
    const { data } = landingTestsSchema.shape.counts.safeParse([count]);

    // Assert
    expect(data).toStrictEqual([{ ...count, type: "integration" }]);
  });
});

describe("a file in a record", () => {
  it("has a file of tests shared by packages as the kind that ran it, where no tag says", () => {
    // Arrange
    const names: Names = [["a one"], ["a two", "test-type:property"]];

    // Act
    const record = recordOf(
      FIRST,
      [listed("unit", "packages/facts/shared-test/a.ts", names, ROOT)],
      ROOT,
    );

    // Assert
    expect(filesIn(record)[0]?.tests.map(({ type }) => type)).toStrictEqual(["unit", "property"]);
  });

  it("has a file outside the root by its whole path", () => {
    // Arrange
    const outside = repoRootSchema.parse("/tmp/one-more");

    // Act
    const files = filesIn(recordOf(FIRST, [listed("unit", UNIT, [["a one"]], outside)], ROOT));

    // Assert
    expect(files.map(({ file }) => file)).toStrictEqual([`${outside}/${UNIT}`]);
  });

  it("has no file where none is kept yet", () => {
    // Arrange
    const none = null;

    // Act
    const files = filesIn(none);

    // Assert
    expect(files).toStrictEqual([]);
  });
});

const was = recordOf(FIRST, [listed("unit", UNIT, [["a one"]], ROOT)], ROOT);
const now = recordOf(
  SECOND,
  [
    listed("unit", UNIT, [["a one"], ["a two"], ["a three", "test-phase:daily+"]], ROOT),
    listed("scenarios", FEATURE, [["s one"]], ROOT),
  ],
  ROOT,
);

describe("what's kept of a landing", () => {
  it("is its counts by place, level and first run, none of them none, and what was compared", () => {
    // Arrange
    const compared = compare(filesIn(was), filesIn(now));

    // Act
    const landing = landingOf(was, now, compared);

    // Assert
    expect(landingTestsSchema.parse(landing)).toStrictEqual(landing);
    expect(landing).toMatchObject({ commit: SECOND, before: FIRST, compared });
    expect(landing.counts).toHaveLength(3);
    expect(landing.counts).toStrictEqual(
      expect.arrayContaining([
        { place: "packages/dalbo", type: "unit", runs: "check+", many: 2 },
        { place: "packages/dalbo", type: "unit", runs: "daily+", many: 1 },
        { place: "docs/dalbo/features", type: "integration", runs: "check+", many: 1 },
      ]),
    );
  });

  it("says it's the first, where nothing was kept before", () => {
    // Arrange
    const compared = compare([], filesIn(now));

    // Act
    const landing = landingOf(null, now, compared);

    // Assert
    expect(landing.before).toBeNull();
    expect(landing.compared).toStrictEqual({ ...NOTHING, added: 4 });
  });
});

describe("the counts of a landing", () => {
  it("counts every type in every place, then and now, one that's new or gone too", () => {
    // Arrange
    const [dalbo, features] = [
      placeOf(testFileSchema.parse(UNIT)),
      placeOf(testFileSchema.parse(FEATURE)),
    ];

    // Act
    const [onward, back] = [countsOf(was, now), countsOf(now, was)];

    // Assert
    expect(onward.get(dalbo)).toMatchObject({ was: { unit: 1, e2e: 0 }, now: { unit: 3, e2e: 0 } });
    expect(onward.get(features)).toMatchObject({
      was: { integration: 0 },
      now: { integration: 1 },
    });
    expect(back.get(features)).toMatchObject({ was: { integration: 1 }, now: { integration: 0 } });
  });

  it("counts from none, where nothing was kept before", () => {
    // Arrange
    const none = null;

    // Act
    const counts = [...countsOf(none, now).values()];

    // Assert
    expect(counts.map((one) => one.was.unit)).toStrictEqual([0, 0]);
  });
});
