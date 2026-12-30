import { shownWords } from "dalbo-brands";
import { agentSchema, labelSchema, LabelRefused, ValueUnknown } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  namedInBoth,
  ONE_DATABASE,
  saysOfOne,
  storeNamed,
  StoreUndoFailedError,
  writeFailedSchema,
  writesToSchema,
} from "dalbo-store-interface";

/** What one store says of itself (slice-062e, Designs 1 and 2). */

const ME = agentSchema.parse("cl-vk7");
const SQLITE = storeNamed("sqlite");
const says = saysOfOne({ store: "sqlite", pages: false, failedWhere: () => ONE_DATABASE });
const UNDONE = new StoreUndoFailedError("sqlite", shownWords("it may hold them"), {});

describe("one store's write that failed", () => {
  it("isn't kept, is where the store says, and is run again", () => {
    // Act, Assert
    expect(says.writeFailed(new Error("disk full"), ME)).toStrictEqual({
      stores: [SQLITE],
      where: ONE_DATABASE,
      left: [{ store: SQLITE, has: "not-kept" }],
      after: { is: "run-again" },
    });
  });

  it("may be kept where its undo failed, and is looked for first", () => {
    // Act, Assert
    expect(says.writeFailed(UNDONE, ME)).toMatchObject({
      left: [{ has: "perhaps" }],
      after: { is: "look-first" },
    });
  });

  it.each([
    new ValueUnknown({ field: "label", value: "frob", list: "labels", known: [] }),
    new LabelRefused("REASON_NEEDED", labelSchema.parse("deferred"), shownWords("say why")),
  ])("is nowhere for $message, which is the row's and not the store's", (thrown) => {
    // Act
    const said = says.writeFailed(thrown, ME);

    // Assert
    expect(said).toMatchObject({ stores: [SQLITE], where: null, after: { is: "run-again" } });
  });
});

describe("stores by name", () => {
  it("are in both of two lists by what they're shown as, read apart", () => {
    // Arrange
    const some = [storeNamed("sqlite"), storeNamed("evolu")];

    // Act, Assert
    expect(namedInBoth(some, [storeNamed("evolu")])).toStrictEqual([storeNamed("evolu")]);
    expect(namedInBoth(some, [])).toStrictEqual([]);
  });
});

describe("what a store may say of a write that failed", () => {
  const SAID = says.writeFailed(UNDONE, ME);
  const [LEFT] = SAID.left;
  it("is never two stores at one place, a store twice, or run again where one has it", () => {
    // Arrange
    const wrong = [
      { ...SAID, stores: [SQLITE, storeNamed("evolu")] },
      { ...SAID, left: [LEFT, LEFT] },
      { ...SAID, after: { is: "run-again" } },
    ];

    // Act
    const read = [SAID, ...wrong].map((said) => writeFailedSchema.safeParse(said).success);

    // Assert
    expect(read).toStrictEqual([true, false, false, false]);
  });

  it("is never that a write lacks a store it goes into", () => {
    // Act
    const read = writesToSchema.safeParse({ stores: [SQLITE], pages: false, lacks: [SQLITE] });

    // Assert
    expect(read.success).toBe(false);
  });
});
