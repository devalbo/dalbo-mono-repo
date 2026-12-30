import { type ShownWords, shownWords } from "dalbo-brands";
import {
  agentSchema,
  factTypeNameSchema,
  type RowAt,
  RowRefusedError,
  StoreWriteError,
  timestampSchema,
} from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { saidTogether } from "#shared-test/saidAs.ts";
import { parityRefusal, refusalOf } from "#src/commands/signed/storeRefusals.ts";
import { asMeOf } from "#src/commands/storeChoice.ts";
import { plainError } from "#tests/helpers/plainError.ts";
import { noteNameSchema, type ParityGap, StoreParityError } from "dalbo-store-interface";

/** A store's fault carries the row it was over, for its report, and never says it (slice-033d, Design 3). */

const THEM = agentSchema.parse("cl-rp1");
const ME = agentSchema.parse("cl-vk7");
const AS_ME = asMeOf(ME);
const FACT = sliceAddedFact({});
const INTO_SQLITE: Parameters<typeof refusalOf>[2] = {
  me: ME,
  writeFailed: saidTogether(["sqlite"]).writeFailed,
  types: [factTypeNameSchema.parse("sliceAdded")],
};
const ROW: RowAt = {
  type: shownWords("sliceAdded"),
  author: THEM,
  at: timestampSchema.parse(FACT.atTime),
  dalbo: null,
};
const PAIR = saidTogether(["sqlite", "evolu"]).writesTo.stores;
const GAP: ParityGap = {
  type: factTypeNameSchema.parse("sliceAdded"),
  id: idOf(FACT, THEM),
  author: THEM,
  fact: { ...FACT },
  missingFrom: "sqlite",
  copiedBy: "anybody",
};

/** What a list is refused with, where its stores differ on these. */
const parityOf = (gaps: readonly ParityGap[]) =>
  parityRefusal(new StoreParityError(gaps, PAIR, []), { me: ME, asMe: AS_ME }).error;

describe("the stores that differ, and by how many facts (slice-033d)", () => {
  const TWO: ParityGap = {
    ...GAP,
    missingFrom: "neither",
    heldAs: [
      { store: "sqlite", author: null },
      { store: "evolu", author: THEM },
    ],
  };
  const { heldAs: _untold, ...UNTOLD } = TWO;
  it.each<[what: ShownWords, gaps: readonly ParityGap[]]>([
    [shownWords("one missing from a store, both of a pair"), [GAP]],
    [
      shownWords("the same fact missing from each, once"),
      [GAP, { ...GAP, missingFrom: "evolu", copiedBy: "its-author" }],
    ],
    [shownWords("one under two authors, the two that hold it"), [TWO]],
    [shownWords("one under two authors that aren't told, all there are"), [UNTOLD]],
  ])("are, for %s", (_what, gaps) => {
    // Act
    const { fault } = parityOf(gaps);

    // Assert
    expect(fault).toStrictEqual({
      stores: ["sqlite", "evolu"],
      problem: { is: "differ", facts: 1 },
      where: null,
      writing: null,
    });
  });
});

describe("stores that differ where a note can't be read (slice-062g, Design 9)", () => {
  it("have it named, by its file in the store's folder, before what to do", () => {
    // Arrange
    const name = noteNameSchema.parse("20261229t162100-3f9ab2c1");

    // Act
    const { error } = parityRefusal(new StoreParityError([GAP], PAIR, [name]), {
      me: ME,
      asMe: AS_ME,
    });

    // Assert
    expect(plainError(error).message.split("\n").slice(1)).toStrictEqual([
      "what was being written can't be read, in the store's folder: unfinished/20261229t162100-3f9ab2c1.json",
      "copy what each is missing: pnpm dalbo facts copy --author cl-vk7",
    ]);
  });
});

describe("the row a store's fault was over (slice-033d)", () => {
  it("is the first the stores differ on, or none where they name none", () => {
    // Act
    const [differ, unnamed] = [parityOf([GAP]), parityOf([])];

    // Assert
    expect(differ.row).toStrictEqual(ROW);
    expect(unnamed.row).toBeUndefined();
  });

  it("is the one a store wouldn't take, whoever left it", () => {
    // Arrange
    const refused = new RowRefusedError("it isn't one", ROW);

    // Act
    const { error } = refusalOf(new StoreWriteError("sqlite", refused, []), AS_ME, INTO_SQLITE);

    // Assert
    expect(error).toMatchObject({ code: "STORE_WRITE_FAILED", row: ROW });
  });

  it("is none where what was thrown was over none, or is no error", () => {
    // Act
    const rows = [new Error("disk full"), "stopped"].map(
      (thrown) => refusalOf(thrown, AS_ME, INTO_SQLITE).error.row,
    );

    // Assert
    expect(rows).toStrictEqual([undefined, undefined]);
  });
});
