import { describe, expect, it, vi } from "vitest";
import { lockedBySomebody, NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import type { LockTiming } from "#src/basics/lockTiming.ts";
import { durationMsSchema } from "#src/kinds/brands.ts";
import { heldBy } from "#src/stores/holding/heldBy.ts";
import { namedOnce } from "#src/stores/holding/watching.ts";
import type { HolderNotes, NoteFound } from "#src/stores/holder.contract.ts";
import { lockFileOf, StoreLocked } from "#src/stores/storeLocked.ts";
import { storeFolderSchema } from "#src/stores/storeWhere.ts";
import { holderAt } from "./holds.ts";

/** One that can't look while it waits looks once, as it's refused (slice-033d1). */

const FOLDER = storeFolderSchema.parse("/stores/a");
const FOUND: NoteFound = { beside: "sqlite", holder: holderAt(1) };
const NO_TIME = durationMsSchema.parse(0);
const refused = () => lockedBySomebody(FOLDER, waitOf(1000).ms(), "sqlite");

const none = () => Promise.resolve();

/** Notes that say `found` when they're asked. */
const saying = (found: NoteFound | null) => {
  const who = vi.fn<HolderNotes["who"]>(() => Promise.resolve(found));
  const naming = { notesIn: () => ({ had: none, letGo: none, who }), me: () => holderAt(9) };
  const timing: LockTiming = { ...NODE_TIMING, naming };
  return { who, timing };
};

describe("one that can't look while it waits (slice-033d1)", () => {
  it("gives what it was run for, and never looks, where it isn't refused", async () => {
    // Arrange
    const { who, timing } = saying(FOUND);

    // Act
    const given = await namedOnce(timing, () => FOLDER);

    // Assert
    expect(given).toBe(FOLDER);
    expect(who).not.toHaveBeenCalled();
  });

  it("is refused by the name alone of who has the lock then, no time said", async () => {
    // Arrange
    const { who, timing } = saying(FOUND);

    // Act
    const named = namedOnce(timing, () => Promise.reject(refused()));

    // Assert
    await expect(named).rejects.toMatchObject({
      message: refused().message,
      wait: { seen: [{ ...FOUND, seenForMs: NO_TIME }] },
    });
    expect(who).toHaveBeenCalledWith("sqlite");
    expect(heldBy({ ...refused().wait, seen: [{ ...FOUND, seenForMs: NO_TIME }] })).toBe(
      "cl-rp1's `sliks tx`",
    );
  });

  it("is refused as it was, where nobody can be named", async () => {
    // Arrange
    const error = refused();

    // Act
    const named = namedOnce(saying(null).timing, () => Promise.reject(error));

    // Assert
    await expect(named).rejects.toBe(error);
  });
});

describe("one with nobody to look for (slice-033d1)", () => {
  it("is refused as it was, where who had it was seen already", async () => {
    // Arrange
    const { folder, waitMs, wait } = refused();
    const seen = [{ ...FOUND, seenForMs: wait.waitedMs }];
    const error = new StoreLocked(folder, waitMs, { ...wait, seen });
    const { who, timing } = saying(FOUND);

    // Act
    const named = namedOnce(timing, () => Promise.reject(error));

    // Assert
    await expect(named).rejects.toBe(error);
    expect(who).not.toHaveBeenCalled();
  });

  it("throws on what isn't a lock's refusal, and never looks", async () => {
    // Arrange
    const { who, timing } = saying(FOUND);
    const error = new Error("a full disk");

    // Act
    const failed = namedOnce(timing, () => Promise.reject(error));

    // Assert
    await expect(failed).rejects.toBe(error);
    expect(who).not.toHaveBeenCalled();
  });
});

describe("the file each lock is on (slice-033d1)", () => {
  it("is the folder's own, the pages', or SQLite's store", () => {
    // Act
    const files = [lockFileOf("folder"), lockFileOf("pages"), lockFileOf("sqlite")];

    // Assert
    expect(files).toStrictEqual(["dalbo-store.lock", "dalbo-pages.lock", "dalbo-db.sqlite"]);
  });
});
