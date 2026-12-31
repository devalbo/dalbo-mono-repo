import { type ShownWords, shownWords } from "dalbo-brands";
import { memoryLock, steppedClock, UNTOLD, unparted, waitOf } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import type { LockTiming } from "#src/basics/lockTiming.ts";
import { type LockHold, type LockPort, holdLock } from "#src/stores/lockHeld.ts";
import { type HolderNotes, LOOKS_EVERY_MS, type NoteFound } from "#src/stores/holder.contract.ts";
import { TEN_SECONDS } from "#src/stores/lockWait.ts";
import { storeFolderSchema } from "#src/stores/storeWhere.ts";
import { holderAt } from "./holds.ts";

/** What a hold leaves beside its lock, and what one that waits sees there (slice-033d1, Design 1 and 2). */

const FOLDER = storeFolderSchema.parse("/stores/a");
const ran = (hold: LockHold): Promise<LockHold> => Promise.resolve(hold);

/** What was done, in order, with a lock and the note beside it. */
const doneWith = (body: () => Promise<void>) => {
  const done: ShownWords[] = [];
  const kept = (what: ShownWords) => (): Promise<void> => {
    done.push(what);
    return Promise.resolve();
  };
  const { port } = memoryLock();
  const told: LockPort = {
    of: port.of,
    tryTake: async (folder) => {
      const release = await port.tryTake(folder);
      done.push(shownWords("lock had"));
      return release === null ? null : kept(shownWords("lock let go"));
    },
  };
  const notes: HolderNotes = {
    had: kept(shownWords("note written")),
    letGo: kept(shownWords("note removed")),
    who: () => Promise.resolve(null),
  };
  const naming = { notesIn: () => notes, me: () => holderAt(1) };
  const timing = { clock: steppedClock(0), times: UNTOLD, naming, part: unparted };
  const holding = holdLock({ lock: told, timing, folder: FOLDER, lockWait: TEN_SECONDS }, body);
  return { done, holding };
};

/** Waits `ms` for the folder's lock, had by another throughout: each look answered by the next of `answers`, the last from then on. */
const waited = async (ms: Parameters<typeof waitOf>[0], answers: readonly (NoteFound | null)[]) => {
  const lock = memoryLock();
  await lock.port.tryTake(FOLDER);
  const clock = steppedClock(0);
  const looks: (typeof ms)[] = [];
  const notes: HolderNotes = {
    had: vi.fn<HolderNotes["had"]>(),
    letGo: vi.fn<HolderNotes["letGo"]>(),
    who: () => {
      looks.push(clock.now());
      return Promise.resolve(answers[Math.min(looks.length, answers.length) - 1] ?? null);
    },
  };
  const naming = { notesIn: () => notes, me: () => holderAt(9) };
  const timing: LockTiming = { clock, times: UNTOLD, naming, part: unparted };
  const waiting = holdLock({ lock: lock.port, timing, folder: FOLDER, lockWait: waitOf(ms) }, ran);
  return { waiting, notes, looks };
};

describe("a hold's note (slice-033d1)", () => {
  const ORDER = ["lock had", "note written", "body", "note removed", "lock let go"];

  it("is written once the lock is had, and removed before it's let go", async () => {
    // Act
    const { done, holding } = doneWith(() => {
      done.push(shownWords("body"));
      return Promise.resolve();
    });
    await holding;

    // Assert
    expect(done).toStrictEqual(ORDER);
  });

  it("is removed however the body ends", async () => {
    // Act
    const { done, holding } = doneWith(() => {
      done.push(shownWords("body"));
      return Promise.reject(new Error("stopped"));
    });

    // Assert
    await expect(holding).rejects.toThrow("stopped");
    expect(done).toStrictEqual(ORDER);
  });
});

describe("one that waits, and who it sees (slice-033d1)", () => {
  const ONE: NoteFound = { beside: "folder", holder: holderAt(1) };

  it("looks from the start of its wait, and every 200 ms", async () => {
    // Act
    const { waiting, looks } = await waited(1000, [ONE]);
    await expect(waiting).rejects.toMatchObject({ held: "folder" });

    // Assert
    expect(looks.slice(0, 5)).toStrictEqual([0, 1, 2, 3, 4].map((n) => n * LOOKS_EVERY_MS));
  });

  it("is refused with the one hold it saw, for as long as it saw it, and writes no note", async () => {
    // Act
    const { waiting, notes } = await waited(1000, [ONE]);

    // Assert
    await expect(waiting).rejects.toMatchObject({
      wait: { lock: "folder", waitedMs: 1000, seen: [{ ...ONE, seenForMs: 1000 }] },
    });
    expect(notes.had).not.toHaveBeenCalled();
    expect(notes.letGo).not.toHaveBeenCalled();
  });

  it("tells each hold from the next, in order, two by one process too", async () => {
    // Arrange
    const again: NoteFound = { ...ONE, holder: { ...ONE.holder, since: holderAt(2).since } };
    const other: NoteFound = { ...ONE, holder: holderAt(3) };

    // Act
    const { waiting } = await waited(1000, [ONE, ONE, again, other]);

    // Assert
    await expect(waiting).rejects.toMatchObject({
      wait: { seen: [{ holder: ONE.holder }, { holder: again.holder }, { holder: other.holder }] },
    });
  });

  it("is refused all the same where nobody can be named", async () => {
    // Act
    const { waiting } = await waited(1000, [null]);

    // Assert
    await expect(waiting).rejects.toMatchObject({ held: "folder", wait: { seen: [] } });
  });
});
