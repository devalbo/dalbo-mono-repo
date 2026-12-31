import { shownWords } from "dalbo-brands";
import {
  type DalboFacts,
  type FactStore,
  type HeldStore,
  JSONL_FS,
  type Written,
} from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { combining, ME, togetherBy, TRIO } from "#tests/helpers/together.ts";

/** Stores that were opened, and then moved aside by another, as a migration does, while a write waited for the lock (cl-rp1/1009#1). */

const FACT = sliceAddedFact({});
const ROW = { id: idOf(FACT, ME), author: ME, fact: FACT };
const SECOND = sliceAddedFact({ sliceId: "slice-002" });

/** A way of asking them. */
interface Way {
  readonly way: ReturnType<typeof shownWords>;
  readonly put: (store: FactStore<DalboFacts>) => Promise<Written>;
}
const WAYS: readonly Way[] = [
  { way: shownWords("a write"), put: (store) => store.write([FACT]) },
  { way: shownWords("a keep"), put: (store) => store.keep([ROW]) },
  {
    way: shownWords("a write in exclusive"),
    put: (store) => store.exclusive(() => store.write([FACT])),
  },
];

/** Every set of stores that are put together. */
const SETS: readonly { readonly over: readonly HeldStore[] }[] = [
  { over: TRIO },
  { over: ["sqlite", "evolu"] },
  { over: ["sqlite", JSONL_FS] },
  { over: ["evolu", JSONL_FS] },
];

const asked = (over: readonly HeldStore[]) => {
  const stillCurrent = vi.fn<() => Promise<void>>().mockResolvedValue();
  return { stillCurrent, ...togetherBy({}, over, { ...combining(), stillCurrent }) };
};

describe.each(SETS)("$over together, asked once the lock is had", ({ over }) => {
  it.each(WAYS)("refuse $way where they've moved on, with nothing written", async ({ put }) => {
    // Arrange
    const { parity, stillCurrent, holding } = asked(over);
    const movedOn = new Error("moved on");
    stillCurrent.mockRejectedValue(movedOn);

    // Act
    const written = put(parity);

    // Assert
    await expect(written).rejects.toBe(movedOn);
    expect(holding()).toStrictEqual([]);
  });

  it("are asked once for a body and the writes in it, and again for the next", async () => {
    // Arrange
    const { parity, stillCurrent } = asked(over);

    // Act
    await parity.exclusive(async () => {
      await parity.write([FACT]);
      await parity.write([SECOND]);
    });
    const { length: inOneHold } = stillCurrent.mock.calls;
    await parity.write([FACT]);

    // Assert
    expect(inOneHold).toBe(1);
    expect(stillCurrent).toHaveBeenCalledTimes(2);
  });
});
