import { describe, expect, it } from "vitest";
import { partRulesReport } from "#src/partRules/check.ts";
import { PART_TABLE } from "#src/partRules/parts.contract.ts";
import type { PartTable } from "#src/partRules/parts.contract.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";
import type { Words } from "#tests/helpers/written.ts";
import { COMMANDS, JSON_STORE, NONE, type Row, SQLITE, TABLE_AT, tableOf, used } from "./asked.ts";

/** Which row a file is in, and a table that isn't as the folders are (slice-063, Design 2 and 6). */

const linesOf = (table: PartTable, held: readonly Words[], uses: readonly Words[]) =>
  partRulesReport(
    {
      found: held.flatMap((file) => uses.map((name) => used(file, name, 1))),
      held: pathsOf(...held),
    },
    table,
    NONE,
  ).lines.slice(0, -1);

const row = (folder: Words, uses: readonly Words[]): Row => [folder, uses];

describe("the row a file is in", () => {
  it.each([
    "packages/dalbo/src/new/a.ts",
    "packages/dalbo/src/a.ts",
    "packages/dalbo/src/commandsOld/a.ts",
  ])("is none for %s, which is refused though it uses nothing", (file) => {
    // Act, Assert
    expect(linesOf(tableOf([[COMMANDS, []]], []), [`${COMMANDS}/a.ts`, file], [])).toStrictEqual([
      `✗ ${file}: in no row, so what it may use isn't decided (${TABLE_AT})`,
    ]);
  });

  it("is the longest folder's, whichever comes first", () => {
    // Arrange
    const short = row(COMMANDS, [SQLITE]);
    const long = row(`${COMMANDS}/store`, [JSON_STORE]);
    const held = [`${COMMANDS}/a.ts`, `${COMMANDS}/store/a.ts`];

    // Act
    const lines = [tableOf([short, long], []), tableOf([long, short], [])].map((table) =>
      linesOf(table, held, [JSON_STORE]),
    );

    // Assert
    const refused = [expect.stringContaining(`✗ ${COMMANDS}/a.ts:1: uses`)];
    expect(lines).toStrictEqual([refused, refused]);
  });

  it("is a whole package's, beside rows for another's folders", () => {
    // Arrange
    const table = tableOf(
      [
        [COMMANDS, []],
        ["packages/pages", [JSON_STORE]],
      ],
      [],
    );

    // Act
    const lines = linesOf(table, [`${COMMANDS}/a.ts`, "packages/pages/src/a.ts"], [JSON_STORE]);

    // Assert
    expect(lines).toStrictEqual([expect.stringContaining(`✗ ${COMMANDS}/a.ts:1: uses`)]);
  });
});

describe("a row with no file in it", () => {
  it("is refused, though a longer row under it has one", () => {
    // Arrange
    const table = tableOf(
      [
        [COMMANDS, []],
        [`${COMMANDS}/store`, []],
      ],
      [],
    );

    // Act, Assert
    expect(linesOf(table, [`${COMMANDS}/store/a.ts`], [])).toStrictEqual([
      `✗ ${COMMANDS}: no file is in this row: remove it (${TABLE_AT})`,
    ]);
  });
});

describe("this repo's table", () => {
  it("lets the stores' packages into adapters, and nowhere else", () => {
    // Arrange
    const stores = PART_TABLE.kept.flatMap(({ packages }) => packages);

    // Act
    const having = PART_TABLE.parts.filter(({ uses }) => stores.some((one) => uses.includes(one)));

    // Assert
    expect(stores).toHaveLength(3);
    expect(having.map(({ folder }) => folder)).toStrictEqual(["packages/dalbo/src/adapters"]);
  });
});
