import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { fileTextSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { HELD } from "#src/counts/held/reading.ts";
import { countedToday } from "#src/counts/today/counted.ts";
import { APPROVAL, BEFORE } from "#tests/helpers/lists/approval.ts";
import { broughtBy } from "#tests/helpers/lists/broughtBy.ts";
import { count, type CountSaid, resultWith } from "#tests/helpers/results.ts";
import type { Json, Words } from "#tests/helpers/written.ts";

/** A list brought to what its check counted, by its counts alone (src/counts/today/counted.ts; slice-047d, Design 7). */

const PACKAGES = [{ folder: filePathSchema.parse("packages/one"), name: shownWords("dalbo-one") }];
const [A, B] = ["packages/one/src/a.ts", "packages/one/src/b.ts"];

interface Given {
  readonly file: `${"naked-types" | "limits" | "folder-sizes" | "subject-uses" | "switched-off-checks" | "coverage-exclusions"}.approved.json`;
  readonly list: Json;
  readonly counts: readonly CountSaid[];
  readonly approval: Parameters<ReturnType<typeof broughtBy>["brought"]>[0];
}
/** What it said of one list, and what it wrote. */
const brought = async ({ file, list, counts, approval }: Given) => {
  const each = HELD.filter((one) => one.file === file).map((one) =>
    broughtBy((bring, packages) => {
      const { counts: counted } = resultWith({ counts });
      const text = fileTextSchema.parse(JSON.stringify(list));
      return Promise.resolve(countedToday({ list: one, text, counts: counted, packages }, bring));
    }, PACKAGES),
  );
  const reports = await Promise.all(each.map((one) => one.brought(approval)));
  return {
    exits: reports.map(({ exit }) => exit),
    lines: reports.flatMap(({ lines }) => lines),
    written: each.flatMap(({ written }) => written),
  };
};
const NAKED = "naked-types.approved.json";
const nakedOf = (...rows: readonly Json[]) => ({ approvedBy: [{ ...BEFORE }], rows, forGood: [] });

describe("a list brought to its counts", () => {
  it("lowers a row, takes out one at none, and keeps who approved one and what's above the rows", async () => {
    // Arrange
    const list = {
      note: "noons",
      ...nakedOf({ file: A, most: 5, approvedBy: { ...BEFORE } }, { file: B, most: 1 }),
    };

    // Act
    const { exits, written } = await brought({
      file: NAKED,
      list,
      approval: null,
      counts: [
        count("string", A, 2, true),
        count("number", A, 1, true),
        count("string", "tests/a.ts", 9, false),
      ],
    });

    // Assert
    expect(exits).toStrictEqual([0]);
    expect(written).toStrictEqual([
      { ...list, rows: [{ file: A, most: 3, approvedBy: { ...BEFORE } }] },
    ]);
  });
});

describe("a row brought down", () => {
  it("has its fields in the order they were in, so only what's changed is in the diff", async () => {
    // Arrange
    const row = { note: "first", file: A, most: 5, approvedBy: { ...BEFORE } };

    // Act
    const { written } = await brought({
      file: NAKED,
      list: nakedOf(row),
      counts: [count("string", A, 2, true)],
      approval: null,
    });

    // Assert: as text, since the same fields in another order are equal.
    expect(JSON.stringify(written)).toBe(JSON.stringify([nakedOf({ ...row, most: 2 })]));
  });
});

describe("a list with more than rows of counts", () => {
  it("takes a file out of those for good with its row, and leaves the rest there", async () => {
    // Arrange
    const kept = { file: A, why: "a test's", approvedBy: { ...BEFORE } };
    const list = {
      ...nakedOf({ file: A, most: 1 }, { file: B, most: 1 }),
      forGood: [kept, { ...kept, file: B }],
    };

    // Act
    const { written } = await brought({
      file: NAKED,
      list,
      counts: [count("string", A, 1, true)],
      approval: null,
    });

    // Assert
    expect(written).toStrictEqual([{ ...nakedOf({ file: A, most: 1 }), forGood: [kept] }]);
  });

  it("keeps a row that lets by a thing while it's found, and takes it out when it isn't", async () => {
    // Arrange
    const [stays, goes] = ["src/a.ts", "src/b.ts"].map((file) => ({ package: "dalbo-one", file }));

    // Act
    const { written } = await brought({
      file: "coverage-exclusions.approved.json",
      list: { approvedBy: [], rows: [{ ...stays }, { ...goes }] },
      counts: [count("left-out", A, 1, true)],
      approval: null,
    });

    // Assert
    expect(written).toStrictEqual([{ approvedBy: [], rows: [stays] }]);
  });
});

const RISING: Given = {
  file: NAKED,
  list: nakedOf({ file: A, most: 1 }),
  counts: [count("string", A, 2, true), count("string", B, 1, true)],
  approval: null,
};
describe("a list where something would rise", () => {
  it("is as it was with no approval, each named", async () => {
    // Act
    const { exits, lines, written } = await brought(RISING);

    // Assert
    expect({ exits, written }).toStrictEqual({ exits: [1], written: [] });
    expect(lines).toStrictEqual([
      `✗ ${A}: 1 would rise to 2`,
      `✗ ${B}: 1 counted, with no row`,
      expect.stringContaining(`✗ ${NAKED} is as it was`),
    ]);
  });

  it("is raised with one, on the rows that rose and no other", async () => {
    // Act
    const { exits, written } = await brought({ ...RISING, approval: APPROVAL });

    // Assert
    const approvedBy = { ...APPROVAL };
    expect(exits).toStrictEqual([0]);
    expect(written).toStrictEqual([
      nakedOf({ file: A, most: 2, approvedBy }, { file: B, most: 1, approvedBy }),
    ]);
  });
});

interface NewRow extends Pick<Given, "file"> {
  readonly counted: CountSaid;
  readonly row: Readonly<Record<Words, Json>>;
}
describe("a row there wasn't", () => {
  it.each<NewRow>([
    {
      file: "limits.approved.json",
      counted: count("fileLines", "packages/one", 400, true),
      row: { package: "dalbo-one", limit: "fileLines", most: 400 },
    },
    {
      file: "folder-sizes.approved.json",
      counted: count("entries", "packages/one/src", 14, true),
      row: { folder: "packages/one/src", most: 14 },
    },
    {
      file: "subject-uses.approved.json",
      counted: count("ground uses stores", "packages/dalbo/src/a.ts", 1, true),
      row: { subject: "ground", uses: "stores", most: 1 },
    },
  ])("says all the rows of $file say", async ({ file, counted, row }) => {
    // Act
    const { written } = await brought({
      file,
      list: { approvedBy: [], rows: [] },
      counts: [counted],
      approval: APPROVAL,
    });

    // Assert
    const approvedBy = { ...APPROVAL };
    expect(written).toStrictEqual([{ approvedBy: [], rows: [{ ...row, approvedBy }] }]);
  });

  it("is asked for by hand, approved or not, where a row says why too", async () => {
    // Act
    const { exits, lines, written } = await brought({
      file: "switched-off-checks.approved.json",
      list: { approvedBy: [], rows: [] },
      counts: [count("lint-rule-hidden no-var", A, 1, true)],
      approval: APPROVAL,
    });

    // Assert
    expect({ exits, written }).toStrictEqual({ exits: [1], written: [] });
    expect(lines[0]).toBe(
      `✗ ${A}: lint-rule-hidden no-var: 1 counted, with no row: put it right, or write its row, with why and an approval of it`,
    );
  });
});
