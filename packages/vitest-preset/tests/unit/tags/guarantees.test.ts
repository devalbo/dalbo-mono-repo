import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  guaranteeFaults,
  guaranteeNameSchema,
  type Guarantees,
  guaranteeSchema,
  guaranteesNotTried,
  guaranteesTried,
} from "dalbo-vitest-preset";
import { carrying, filesOf, titled } from "#tests/helpers/tagged.ts";

/** Each fault of a tag that names a guarantee, or a scenario that says the same, planted (slice-062d, Design 6). */

type Name = z.input<typeof guaranteeNameSchema>;
type Words = z.input<typeof guaranteeSchema>["inFull"];
const listOf = (...rows: readonly (readonly [Name, Words])[]): Guarantees =>
  new Map(
    rows.map(([name, inFull]) => [
      guaranteeNameSchema.parse(name),
      guaranteeSchema.parse({
        inFull,
        leftOut: null,
        from: [{ is: "only-tried", looked: "nowhere" }],
        neededBy: ["every-read"],
      }),
    ]),
  );
const STORES = listOf(["store/kept-whole", "It's whole"], ["store/one-each", "One each"]);
const POOL = listOf(["pool/one-worker", "One worker"]);

const FEATURE = "packages/a/tests/features/a.feature";
const CASES = "packages/a/tests/unit/a.test.ts";
type Tags = Parameters<typeof carrying>[2];
const test = (...tags: Tags) => `it("a", { tags: ${JSON.stringify(tags)} }, () => {});\n`;
const WHOLE = "guarantee:store/kept-whole";
const EACH = "guarantee:store/one-each";
const RIGHT = "<store>: It's whole";

const faultsIn = (files: Parameters<typeof filesOf>[0]) =>
  guaranteeFaults(filesOf(files), [STORES, POOL]).map(
    ({ code, file, line, tag, also }) =>
      `${file}:${line} ${code} ${tag}${also === null ? "" : ` ${also.file}:${also.line}`}`,
  );

describe("a file's faults", () => {
  it("are said in the order of their lines, whichever each is", () => {
    // Arrange
    const file = [
      titled(carrying("scenario", 3, [WHOLE], [1]), "a title of its own"),
      titled(carrying("scenario", 5, ["also-in:NONE-1"], [1]), "nothing promised"),
    ];

    // Act
    const faults = faultsIn({ [FEATURE]: file });

    // Assert
    expect(faults).toStrictEqual([
      `${FEATURE}:3 GUARANTEE_NOT_IN_FULL ${WHOLE}`,
      `${FEATURE}:5 ALSO_IN_NOT_KNOWN also-in:NONE-1`,
    ]);
  });
});

describe("a scenario that tries a guarantee", () => {
  it("is right with its words after its store's, tagged itself or by its Rule", () => {
    // Arrange
    const file = [
      titled(carrying("scenario", 3, [WHOLE], [1]), RIGHT),
      carrying("rule", 5, ["guarantee:pool/one-worker"], [1]),
      titled(carrying("scenario", 7, [], [1, 5]), "<store>: One worker"),
      titled(carrying("scenario", 9, ["slice:062d"], [1]), "nothing promised"),
    ];

    // Act
    const faults = faultsIn({ [FEATURE]: file });

    // Assert
    expect(faults).toStrictEqual([]);
  });

  it.each<Words>([
    "It's whole",
    "<store>: It's  whole",
    "<sytem>: It's whole",
    "<store>: It's whole.",
    "json: It's whole",
  ])("isn't in full: %s", (title) => {
    // Arrange
    const file = [titled(carrying("scenario", 3, [WHOLE], []), title)];

    // Act
    const faults = faultsIn({ [FEATURE]: file });

    // Assert
    expect(faults).toStrictEqual([`${FEATURE}:3 GUARANTEE_NOT_IN_FULL ${WHOLE}`]);
  });

  it("isn't in full with no title at all", () => {
    // Arrange
    const file = [carrying("scenario", 3, [WHOLE], [])];

    // Act
    const faults = faultsIn({ [FEATURE]: file });

    // Assert
    expect(faults).toStrictEqual([`${FEATURE}:3 GUARANTEE_NOT_IN_FULL ${WHOLE}`]);
  });
});

describe("a scenario that tries a guarantee of version control's", () => {
  it("is right with its words after a version control system's", () => {
    // Arrange
    const file = [titled(carrying("scenario", 3, [WHOLE], []), "<system>: It's whole")];

    // Act
    const faults = faultsIn({ [FEATURE]: file });

    // Assert
    expect(faults).toStrictEqual([]);
  });
});

describe("a scenario that tries two", () => {
  it("isn't alone with another beside it, on its Feature, or on its Examples", () => {
    // Arrange
    const beside = [titled(carrying("scenario", 3, [WHOLE, EACH], []), RIGHT)];
    const above = [
      carrying("feature", 1, [EACH], []),
      titled(carrying("scenario", 3, [WHOLE], [1]), RIGHT),
    ];
    const below = [
      titled(carrying("scenario", 3, [WHOLE], []), RIGHT),
      carrying("examples", 6, [EACH], [3]),
    ];

    // Act
    const faults = [beside, above, below].map((file) => faultsIn({ [FEATURE]: file }));

    // Assert
    expect(faults).toStrictEqual([
      [`${FEATURE}:3 GUARANTEE_NOT_ALONE ${EACH} ${FEATURE}:3`],
      [`${FEATURE}:3 GUARANTEE_NOT_ALONE ${WHOLE} ${FEATURE}:1`],
      [`${FEATURE}:3 GUARANTEE_NOT_ALONE ${EACH} ${FEATURE}:3`],
    ]);
  });
});

describe("a tag that names what there isn't", () => {
  it("is a guarantee in no list, and an ID that no test has, in the order of their lines", () => {
    // Arrange
    const file = [
      titled(carrying("scenario", 9, ["guarantee:store/gone"], []), "<store>: Gone"),
      carrying("scenario", 3, ["test-id:AB-01"], []),
    ];

    // Act
    const faults = faultsIn({
      [FEATURE]: file.toReversed(),
      [CASES]: test("guarantee:pool/gone") + test("also-in:AB-02") + test("also-in:AB-01"),
    });

    // Assert
    expect(faults).toStrictEqual([
      `${FEATURE}:9 GUARANTEE_NOT_KNOWN guarantee:store/gone`,
      `${CASES}:1 GUARANTEE_NOT_KNOWN guarantee:pool/gone`,
      `${CASES}:2 ALSO_IN_NOT_KNOWN also-in:AB-02`,
    ]);
  });

  it("isn't one that's no tag of its group's form, nor one in a file that doesn't parse", () => {
    // Arrange
    const files = {
      [CASES]: test("guarantee:kept-whole", "also-in:ab", "nothing:known"),
      "packages/a/tests/b.ts": "const a = ;",
    };

    // Act
    const faults = faultsIn(files);

    // Assert
    expect(faults).toStrictEqual([]);
  });
});

describe("a TypeScript test's tags of guarantees", () => {
  it("are let by, several of each on one test", () => {
    // Arrange
    const ids = [3, 5].map((line) => carrying("scenario", line, [`test-id:AB-0${line}`], []));

    // Act
    const faults = faultsIn({
      [FEATURE]: ids,
      [CASES]: test(WHOLE, EACH, "guarantee:pool/one-worker", "also-in:AB-03", "also-in:AB-05"),
    });

    // Assert
    expect(faults).toStrictEqual([]);
  });
});

describe("a guarantee that nothing tries", () => {
  it("is one no scenario that runs has, whatever a TypeScript test says", () => {
    // Arrange
    const files = filesOf({
      [FEATURE]: [
        titled(carrying("scenario", 3, [WHOLE], []), RIGHT),
        carrying("scenario", 5, [EACH, "blocked-by:slice-062f"], []),
        carrying("scenario", 7, ["guarantee:pool/one-worker", "test-phase:by-hand"], []),
      ],
      [CASES]: test(EACH),
    });

    // Act
    const none = guaranteesNotTried([STORES, POOL], guaranteesTried(files));

    // Assert
    expect(none).toStrictEqual(["store/one-each", "pool/one-worker"]);
  });
});
