import { describe, expect, it, vi } from "vitest";
import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { SET_UP } from "#tests/helpers/fakeLayout.ts";
import { idOf, stateSetFact } from "dalbo-facts/shared-test";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import {
  added,
  copy,
  FIRST,
  inJson,
  JUST_ADDED,
  ME,
  OTHER,
  putIn,
  SECOND,
  STORE,
  TRIO,
  trio,
} from "./trioToCopy.ts";
/** `dalbo facts copy` over three stores, and a JSON store added by hand (slice-003a3, Designs 5 and 6). */

describe("facts copy over the trio: what each store takes", () => {
  it.each<readonly [HeldStore, readonly HeldStore[]]>([
    ["sqlite", ["evolu", JSONL_FS]],
    ["evolu", ["sqlite", JSONL_FS]],
    [JSONL_FS, ["sqlite", "evolu"]],
    ["sqlite", [JSONL_FS]],
    [JSONL_FS, ["evolu"]],
  ])("fills %s from %j, the trio current after", async (lacking, holding) => {
    // Arrange
    const fake = trio(TRIO);
    const id = await putIn(fake, holding, FIRST, ME);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(0);
    expect(printed).toContain(`dalbo: copied sliceAdded slice-001 ${id} to ${lacking}`);

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed.at(-1)).toBe("dalbo: nothing to copy");
    const after = await cli(fake, "slices");
    expect(after.code).toBe(0);
  });

  it("gives SQLite and the JSON store another author's fact, as theirs, and leaves their Evolu's gap", async () => {
    // Arrange
    const fake = trio(TRIO);
    await putIn(fake, ["sqlite", "evolu", JSONL_FS], FIRST, ME);
    const id = await putIn(fake, ["sqlite"], stateSetFact(), OTHER);

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed).toStrictEqual([
      `dalbo: copied sliceStateSet slice-001 ${id} to jsonl-fs`,
      `dalbo: sliceStateSet slice-001 ${id} isn't in evolu, and it's cl-albo1's\n  cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1`,
    ]);
    const kept = await inJson(fake, "sliceStateSet");
    expect(kept).toStrictEqual([{ id: idOf(stateSetFact(), OTHER), author: OTHER }]);
    expect(fake.rows.evolu.size).toBe(1);
  });
});

describe("facts copy over the trio: what no store takes", () => {
  it("leaves a fact with no author, saying each store that won't take it", async () => {
    // Arrange
    const fake = trio(TRIO);
    fake.rows.sqlite.set(idOf(FIRST, null), { fact: FIRST, author: null });

    // Act
    const { printed } = await copy(fake);

    // Assert
    expect(printed.join("\n")).toMatch(/isn't in evolu, and has no author, so no Evolu database/u);
    expect(printed.join("\n")).toMatch(
      /isn't in jsonl-fs, and has no author, so the JSON store won't/u,
    );
    expect(fake.json.files.size).toBe(0);
  });
});

describe("facts copy over the JSON store and one other", () => {
  it("copies between SQLite and the JSON store, opening no Evolu database", async () => {
    // Arrange
    const fake = trio({ ...SET_UP, config: added("sqlite"), evolu: "absent", [JSONL_FS]: "there" });
    const mine = await putIn(fake, ["sqlite"], FIRST, ME);
    const theirs = await putIn(fake, [JSONL_FS], SECOND, OTHER);

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed).toStrictEqual([
      `dalbo: copied sliceAdded slice-002 ${theirs} to sqlite`,
      `dalbo: copied sliceAdded slice-001 ${mine} to jsonl-fs`,
    ]);
    expect(new Set(fake.opened.map(({ choice }) => choice.kind))).toStrictEqual(
      new Set(["sqlite", JSONL_FS]),
    );
  });

  it("copies between Evolu and the JSON store, opening no SQLite", async () => {
    // Arrange
    const fake = trio({ ...SET_UP, config: added("evolu"), sqlite: "absent", [JSONL_FS]: "there" });
    const mine = await putIn(fake, [JSONL_FS], FIRST, ME);
    const theirs = await putIn(fake, ["evolu"], SECOND, OTHER);

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed).toStrictEqual([
      `dalbo: copied sliceAdded slice-001 ${mine} to evolu`,
      `dalbo: copied sliceAdded slice-002 ${theirs} to jsonl-fs`,
    ]);
    expect(fake.opened.map(({ choice }) => choice.kind)).not.toContain("sqlite");
  });
});

describe("a JSON store added to the config by hand (Design 6; Done when 5)", () => {
  it("is refused by every other command as missing, naming facts copy", async () => {
    // Act
    const { code, printed } = await cli(trio(JUST_ADDED), "slices");

    // Assert
    expect({ code, words: printed.join("\n") }).toStrictEqual({
      code: 2,
      words: `dalbo: STORE_MISSING: store isn't in ${JSON_ROOT}, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy`,
    });
  });

  it("is filled with every fact, each with its author, under one hold of the lock, by one write, its pages under another", async () => {
    // Arrange
    const fake = trio(JUST_ADDED);
    const mine = await putIn(fake, ["sqlite", "evolu"], FIRST, ME);
    const theirs = await putIn(fake, ["sqlite", "evolu"], SECOND, OTHER);
    const written = vi.spyOn(fake.json.files, "set");

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed).toStrictEqual([
      `dalbo: made ${STORE}, filled from the others`,
      `dalbo: copied sliceAdded slice-001 ${mine} to jsonl-fs`,
      `dalbo: copied sliceAdded slice-002 ${theirs} to jsonl-fs`,
    ]);

    // Assert
    // Once to write them, and once to read what their pages are made from.
    const journals = written.mock.calls.filter(([path]) => path.endsWith("journal.jsonl"));
    expect([fake.json.lock.tries(), journals.length]).toStrictEqual([2, 1]);
    const kept = await inJson(fake, "sliceAdded");
    expect(kept).toStrictEqual([
      { id: idOf(FIRST, ME), author: ME },
      { id: idOf(SECOND, OTHER), author: OTHER },
    ]);

    // Act
    const slices = await cli(fake, "slices");

    // Assert
    expect(slices.code).toBe(0);
    expect(slices.printed.join("\n")).toMatch(/slice-002/u);
  });
});

describe("a JSON store added by hand, with no fact to fill it or a lost file beside it", () => {
  it("is there once copied even with no fact to fill it with", async () => {
    // Arrange
    const fake = trio(JUST_ADDED);

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed).toStrictEqual([`dalbo: made ${STORE}, filled from the others`]);
    const after = await cli(fake, "slices");
    expect(after.code).toBe(0);
  });

  it("is filled with SQLite's lost file, both from Evolu", async () => {
    // Arrange
    const fake = trio({ ...JUST_ADDED, sqlite: "absent" });
    const id = await putIn(fake, ["evolu"], FIRST, ME);

    // Act, Assert
    const told = await copy(fake);
    expect(told.printed).toStrictEqual([
      "dalbo: made dalbo-db.sqlite again, filled from the others",
      `dalbo: made ${STORE}, filled from the others`,
      `dalbo: copied sliceAdded slice-001 ${id} to sqlite`,
      `dalbo: copied sliceAdded slice-001 ${id} to jsonl-fs`,
    ]);
  });
});
