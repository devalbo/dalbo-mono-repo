import { shownWords } from "dalbo-brands";
import { type HeldStore, JSONL_FS, StoreWriteError } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { devParityStore } from "dalbo-store-combined";
import { describe, expect, it, vi } from "vitest";
import { combining, lastOf, ME, togetherBy, trio } from "#tests/helpers/together.ts";

/** What the stores together are told of each, as they say it (slice-062f). */

const FACT = sliceAddedFact({});
const AUTHORS_ALONE = { gaps: [{ missingFrom: "evolu", copiedBy: "its-author" }] };

describe("a fact that the last store alone lacks", () => {
  it("is said to be its author's to copy, by a list and by kinds read together", async () => {
    // Arrange
    const { alone, parity } = togetherBy({}, ["sqlite", "evolu"], combining());
    await alone.sqlite.write([FACT]);

    // Act
    const [listed, read] = await Promise.allSettled([
      parity.list("sliceAdded"),
      parity.readTogether(["sliceAdded"]),
    ]);

    // Assert
    expect(listed).toMatchObject({ status: "rejected", reason: AUTHORS_ALONE });
    expect(read).toMatchObject({ status: "rejected", reason: AUTHORS_ALONE });
  });

  it("is anybody's to copy where it's another that lacks it", async () => {
    // Arrange
    const { alone, parity } = trio({});
    await alone.sqlite.write([FACT]);
    await alone.evolu.write([FACT]);

    // Act
    const listed = parity.list("sliceAdded");

    // Assert
    await expect(listed).rejects.toMatchObject({
      gaps: [{ missingFrom: JSONL_FS, copiedBy: "anybody" }],
    });
  });
});

describe("the stores together", () => {
  it("are said in the order that's given, and not the one they're written in", () => {
    // Arrange
    const order: readonly HeldStore[] = ["evolu", JSONL_FS, "sqlite"];

    // Act
    const { writesTo } = togetherBy({}, order, { ...combining(), order }).parity;

    // Assert
    expect(writesTo.stores.map(({ shown }) => shown)).toStrictEqual(order);
  });

  it("know which is held open: once its last step fails, the others have the write", () => {
    // Arrange
    const thrown = new StoreWriteError("sqlite", new Error("disk full"), [JSONL_FS, "evolu"]);

    // Act
    const { left } = trio({}).parity.writeFailed(thrown, ME);

    // Assert
    expect(left.map(({ store, has }) => shownWords(`${store.shown} ${has}`))).toStrictEqual([
      "sqlite not-kept",
      "evolu kept",
      "jsonl-fs kept",
    ]);
  });

  it("say that a batch stopped partway can be completed", () => {
    // Act, Assert
    expect(trio({}).parity.batches).toBe("completable");
  });
});

/** All three, each closing by `closes`, which is told which it is. */
const closedBy = (closes: (store: HeldStore) => Promise<void>) => {
  const { heldOpen, takenBack, last } = trio({}).parts;
  if (heldOpen === null || takenBack === null || last === null) throw new Error("one isn't there");
  return devParityStore(
    {
      heldOpen: { ...heldOpen, [Symbol.asyncDispose]: () => closes("sqlite") },
      takenBack: { ...takenBack, [Symbol.asyncDispose]: () => closes(JSONL_FS) },
      last: lastOf({ ...last.store, [Symbol.asyncDispose]: () => closes("evolu") }),
    },
    combining(),
  );
};

describe("the stores together, as they're closed", () => {
  it("are each closed, though another's close fails, and it's thrown", async () => {
    // Arrange
    const closes = vi.fn<(store: HeldStore) => Promise<void>>().mockResolvedValue();
    closes.mockRejectedValueOnce(new Error("disk full"));
    const together = closedBy(closes);

    // Act
    const closed = together[Symbol.asyncDispose]();

    // Assert
    await expect(closed).rejects.toThrow("disk full");
    expect(closes.mock.calls.flat()).toStrictEqual(["evolu", "sqlite", JSONL_FS]);
  });
});
