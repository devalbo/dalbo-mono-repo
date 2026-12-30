import { shownWords } from "dalbo-brands";
import { CommitFailed, type HeldStore, JSONL_FS } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import {
  CopyStoppedError,
  StoreUndoFailedError,
  StoreUnwritableError,
  unwritablePathSchema,
} from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { type Asked, filling, isAlwaysTheStores, type Row } from "#tests/helpers/filling.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** Stores being made whole, stopped partway: which had theirs, and that it goes on when asked again (slice-033d2, Design 2). */

const FULL = new Error("disk full");
const fails = (): Promise<never> => Promise.reject(FULL);
const commitFails = (): Promise<never> => Promise.reject(new CommitFailed(FULL));
const undoFails = (): Promise<never> =>
  Promise.reject(
    new StoreUndoFailedError(JSONL_FS, shownWords("it may hold them"), { cause: FULL }),
  );
const MINE: Row = { fact: sliceAddedFact({ sliceName: "mine" }), author: ME };
const IN_JSON = { sqlite: [], evolu: [], [JSONL_FS]: [MINE] };

/** What stopped it, `asked` told of the stores. */
const stoppedBy = async (had: Parameters<typeof filling>[0], asked: readonly Asked[]) => {
  const made = filling(had, asked, isAlwaysTheStores);
  const [ended] = await Promise.allSettled([made.whole.madeWhole(ME)]);
  if (ended.status === "fulfilled" || !(ended.reason instanceof CopyStoppedError))
    throw new Error("a store being filled was to stop it");
  return { ...made, stopped: ended.reason };
};

describe("a store that won't take what it lacks", () => {
  it.each<Pick<Asked, "at"> & Record<"filled" | "after", readonly HeldStore[]>>([
    { at: "sqlite", filled: [], after: [JSONL_FS] },
    { at: "evolu", filled: ["sqlite"], after: ["sqlite", JSONL_FS] },
  ])("$at: says which had theirs", async ({ at, filled, after }) => {
    // Act
    const { stopped, holding } = await stoppedBy(IN_JSON, [{ at, keep: fails }]);

    // Assert
    expect(stopped.message).toBe(`${at} didn't take them (disk full)`);
    expect(stopped.refused.store).toBe(at);
    expect([stopped.had, stopped.soFar.filled]).toStrictEqual(["not-kept", filled]);
    expect(stopped.soFar.copied).toHaveLength(2);
    expect(holding(MINE)).toStrictEqual(after);
  });

  it("closes every store, whichever stopped it", async () => {
    // Act
    const { steps } = await stoppedBy(IN_JSON, [{ at: "sqlite", keep: fails }]);

    // Assert
    const closed = steps().filter((step) => step.endsWith("closed"));
    expect(closed.toSorted()).toStrictEqual(["evolu closed", "jsonl-fs closed", "sqlite closed"]);
  });

  it("says once whose refusal it is, where that's what it threw", async () => {
    // Act
    const { stopped } = await stoppedBy(IN_JSON, [{ at: "sqlite", keep: commitFails }]);

    // Assert
    expect(stopped.message).toBe("sqlite didn't take them (disk full)");
  });

  it("can't be told of where its undo failed too", async () => {
    // Act
    const had = { sqlite: [MINE], [JSONL_FS]: [] };
    const { stopped } = await stoppedBy(had, [{ at: JSONL_FS, keep: undoFails }]);

    // Assert
    expect(stopped.had).toBe("perhaps");
  });
});

describe("a store that has what it lacked, and fails as it closes", () => {
  it("is said to have it", async () => {
    // Act
    const { stopped, holding } = await stoppedBy(IN_JSON, [{ at: "sqlite", closes: fails }]);

    // Assert
    expect(stopped.message).toBe("sqlite failed once it had them (disk full)");
    expect([stopped.had, stopped.soFar.filled]).toStrictEqual(["kept", ["sqlite"]]);
    expect(holding(MINE)).toStrictEqual(["sqlite", JSONL_FS]);
  });
});

describe("a store that lacked nothing, and fails as it closes", () => {
  it("stops it all the same, with which had theirs by then", async () => {
    // Arrange
    const had = { sqlite: [], evolu: [MINE], [JSONL_FS]: [] };

    // Act
    const { stopped, holding } = await stoppedBy(had, [{ at: "evolu", closes: fails }]);

    // Assert
    expect(stopped.refused.store).toBe("evolu");
    expect(stopped.soFar.filled).toStrictEqual(["sqlite", "evolu"]);
    expect(holding(MINE)).toStrictEqual(["sqlite", "evolu"]);
  });
});

describe("a lost store", () => {
  it("that can't be begun again, stops it before anything's compared", async () => {
    // Act
    const { stopped, steps } = await stoppedBy(IN_JSON, [{ at: "sqlite", begins: fails }]);

    // Assert
    expect(stopped.soFar).toStrictEqual({ copied: [], filled: [], apart: [] });
    expect(steps()).toStrictEqual([]);
  });

  it("has nothing yet while it's apart, though its file was filled", async () => {
    // Act
    const { stopped } = await stoppedBy({ ...IN_JSON, evolu: [] }, [
      { at: "sqlite", again: { isApart: true } },
      { at: "evolu", keep: fails },
    ]);

    // Assert
    expect(stopped.soFar).toMatchObject({ filled: ["sqlite"], apart: ["sqlite"] });
  });

  it("that can't be put in its place hasn't them, and one put there before it has", async () => {
    // Act
    const { stopped } = await stoppedBy({ ...IN_JSON, evolu: [MINE], [JSONL_FS]: [] }, [
      { at: "sqlite", again: { isApart: true } },
      { at: JSONL_FS, again: { isApart: true, placed: fails } },
    ]);

    // Assert
    expect(stopped.had).toBe("not-kept");
    expect(stopped.soFar.apart).toStrictEqual([JSONL_FS]);
  });
});

describe("what's no store's fault, or is said for every command", () => {
  const UNWRITABLE = new StoreUnwritableError(
    "sqlite",
    unwritablePathSchema.parse("/store"),
    "EACCES",
  );
  const MOVED_ON = new Error("the store has moved on");
  it.each([
    { what: "a store that's moved on", thrown: MOVED_ON },
    { what: "a store that can't be written", thrown: UNWRITABLE },
  ])("$what: is thrown on as it is", async ({ thrown }) => {
    // Arrange
    const asked: readonly Asked[] = [{ at: "sqlite", keep: () => Promise.reject(thrown) }];
    const { whole } = filling(IN_JSON, asked, (error) => error === MOVED_ON);

    // Act, Assert
    await expect(whole.madeWhole(ME)).rejects.toBe(thrown);
  });
});

describe("stores that were stopped partway, asked again", () => {
  it("go on, and are whole", async () => {
    // Arrange
    const { holding } = await stoppedBy(IN_JSON, [{ at: "evolu", keep: fails }]);
    const had = { sqlite: [MINE], evolu: [], [JSONL_FS]: [MINE] };
    const again = filling(had, [], isAlwaysTheStores);

    // Act
    const { copied } = await again.whole.madeWhole(ME);

    // Assert
    expect(holding(MINE)).toStrictEqual(["sqlite", JSONL_FS]);
    expect(copied.map(({ to }) => to)).toStrictEqual(["evolu"]);
    expect(again.holding(MINE)).toStrictEqual(TRIO);
  });
});
