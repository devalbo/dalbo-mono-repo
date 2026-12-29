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
import { parityRefusal, refusalOf } from "#src/commands/signed/storeRefusals.ts";
import { succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { asMeOf } from "#src/commands/storeChoice.ts";
import { type ParityGap, StoreParityError } from "#src/facts/parity/gaps.ts";
import { IN_REPO, workspace, WRITE } from "#tests/helpers/sliceCommands.ts";

/** A store's fault carries the row it was over, for its report, and never says it (slice-033d, Design 3). */

const THEM = agentSchema.parse("cl-rp1");
const AS_ME = asMeOf(agentSchema.parse("cl-vk7"));
const FACT = sliceAddedFact();
const INTO_SQLITE: Parameters<typeof refusalOf>[2] = {
  me: agentSchema.parse("cl-vk7"),
  into: ["sqlite"],
  types: [factTypeNameSchema.parse("sliceAdded")],
};
const ROW: RowAt = {
  type: shownWords("sliceAdded"),
  author: THEM,
  at: timestampSchema.parse(FACT.atTime),
  dalbo: null,
};
const GAP: ParityGap = {
  type: factTypeNameSchema.parse("sliceAdded"),
  id: idOf(FACT, THEM),
  author: THEM,
  fact: { ...FACT },
  missingFrom: "sqlite",
};

/** What a list is refused with, where its stores differ on these. */
const parityOf = (gaps: readonly ParityGap[]) =>
  withStore(workspace().ctx, IN_REPO, WRITE, (_store, writer) => {
    const { error } = parityRefusal(new StoreParityError(gaps), writer);
    return Promise.resolve(succeeded(error.row));
  });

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
    [shownWords("the same fact missing from each, once"), [GAP, { ...GAP, missingFrom: "evolu" }]],
    [shownWords("one under two authors, the two that hold it"), [TWO]],
    [shownWords("one under two authors that aren't told, all there are"), [UNTOLD]],
  ])("are, for %s", async (_what, gaps) => {
    // Act
    const fault = await withStore(workspace().ctx, IN_REPO, WRITE, (_store, writer) => {
      const { error } = parityRefusal(new StoreParityError(gaps), writer);
      return Promise.resolve(succeeded(error.fault));
    });

    // Assert
    expect(fault).toStrictEqual(
      succeeded({
        stores: ["sqlite", "evolu"],
        problem: { is: "differ", facts: 1 },
        where: null,
        writing: null,
      }),
    );
  });
});

describe("the row a store's fault was over (slice-033d)", () => {
  it("is the first the stores differ on, or none where they name none", async () => {
    // Act
    const [differ, unnamed] = await Promise.all([parityOf([GAP]), parityOf([])]);

    // Assert
    expect(differ).toStrictEqual(succeeded(ROW));
    expect(unnamed).toStrictEqual({ success: true, data: undefined });
  });

  it("is the one a store wouldn't take, whoever left it", () => {
    // Arrange
    const refused = new RowRefusedError("it isn't one", ROW);

    // Act
    const { error } = refusalOf(new StoreWriteError("sqlite", refused), AS_ME, INTO_SQLITE);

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
