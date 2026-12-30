import { type HeldStore, heldStoreSchema, type OldRow, storeFolderSchema } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { takesAnything } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { stuckRefused, twoAuthorsRefused } from "#src/commands/store/refusing/planRefused.ts";
import { WORDS } from "#tests/helpers/fakeFolder/storeWords.ts";
import type { NotTaken } from "#src/facts/migrating/workedOut/eachGets.ts";
import type { StorePlan, TwoAuthors } from "#src/facts/migrating/workedOut/migratePlan.ts";
import { ALBO1, oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";

/** What `facts migrate` refuses once it has read every store (slice-062h, Design 9). */

const { sqlite: SQLITE, evolu: EVOLU, "jsonl-fs": LOGS } = heldStoreSchema.enum;
const FOLDER = storeFolderSchema.parse("/store");
const rowOf = (letter: Parameters<typeof oldIdOf>[0]): OldRow => ({
  type: "sliceAdded",
  id: oldIdOf(letter),
  author: VK7,
  fields: rawRowOf("sliceAdded", { sliceId: "slice-014" }),
});
const nobody = () => Promise.resolve([]);
const planWith = (store: HeldStore, stuck: readonly NotTaken[]): StorePlan => ({
  of: {
    store,
    words: WORDS[store],
    copiedBy: "anybody",
    keeping: { ...takesAnything, isThere: () => true, broughtUp: nobody, rewritten: nobody },
    rowsFound: nobody,
  },
  gone: [],
  rows: [],
  left: [],
  lacked: [],
  stuck,
});

describe("a row that two stores have as two authors'", () => {
  const whose: TwoAuthors["whose"] = [
    { store: LOGS, author: ALBO1 },
    { store: SQLITE, author: VK7 },
  ];

  it("is said by whose each says it is, with what to do, and which stores for a report", () => {
    // Act
    const error = errorOf(twoAuthorsRefused({ rows: [{ row: rowOf("S"), whose }] }, FOLDER));

    // Assert
    expect(plainError(error)).toStrictEqual({
      code: "STORE_PARITY",
      message: [
        "sliceAdded slice-014 SSSSSSSS is cl-albo1's in jsonl-fs and cl-vk7's in sqlite, so one of them has gone wrong",
        "nothing was changed: find which is right, move the other's file out of /store, and run this again: it's made anew from the rest",
        'how to find which: docs/guide/stores.md, "When a store goes wrong"',
      ].join("\n"),
    });
    expect(error.fault).toStrictEqual({
      stores: [SQLITE, LOGS],
      problem: { is: "differ", facts: 1 },
      where: null,
      writing: null,
    });
    expect(error.row).toMatchObject({ author: VK7 });
  });

  it("has a line for each of the first three, how many more, and what to do once", () => {
    // Arrange
    const rows = ["A", "B", "C", "D", "E"].map((letter) => ({ row: rowOf(letter), whose }));

    // Act
    const { message } = plainError(errorOf(twoAuthorsRefused({ rows }, FOLDER)));

    // Assert
    expect(message.split("\n").map((line) => line.slice(0, 29))).toStrictEqual([
      "sliceAdded slice-014 AAAAAAAA",
      "sliceAdded slice-014 BBBBBBBB",
      "sliceAdded slice-014 CCCCCCCC",
      "and 2 more",
      "nothing was changed: find whi",
      "how to find which: docs/guide",
    ]);
  });
});

describe("an older dalbo's row that two stores have as two authors'", () => {
  it("is named as it was written, though today's dalbo wouldn't take it", () => {
    // Arrange
    const row: OldRow = { ...rowOf("S"), fields: { sliceId: "slice-014" } };
    const whose: TwoAuthors["whose"] = [
      { store: SQLITE, author: null },
      { store: EVOLU, author: VK7 },
    ];

    // Act
    const { message } = plainError(errorOf(twoAuthorsRefused({ rows: [{ row, whose }] }, FOLDER)));

    // Assert
    expect(message).toMatch(
      /^sliceAdded slice-014 SSSSSSSS is no one's in sqlite and cl-vk7's in evolu,/u,
    );
  });
});

describe("a row that a store holds in its old form and can't take anew", () => {
  it("is none, and nothing's refused", () => {
    // Act
    const refused = stuckRefused([planWith(SQLITE, []), planWith(EVOLU, [])]);

    // Assert
    expect(refused).toStrictEqual({ success: true, data: null });
  });

  it.each<[NotTaken["why"], Parameters<typeof expect.stringContaining>[0]]>([
    ["its-author-isnt-here", "it's cl-vk7's, who has no database on this computer"],
    ["too-big", "written anew it's over the size evolu takes"],
    ["has-no-author", "it has no author, so it can't be written anew as anyone's"],
  ])("is said with why: %s", (why, said) => {
    // Act
    const refused = stuckRefused([
      planWith(SQLITE, []),
      planWith(EVOLU, [{ row: rowOf("S"), why }]),
    ]);

    // Assert
    expect(plainError(errorOf(refused))).toStrictEqual({
      code: "MIGRATE_FAILED",
      message: `evolu holds sliceAdded slice-014 SSSSSSSS as an older dalbo wrote it, and ${said}\nnothing was changed, and dalbo has no way on for this yet`,
    });
  });
});
