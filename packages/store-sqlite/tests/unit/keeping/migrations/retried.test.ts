import { retried } from "#src/keeping/tried.ts";
import { type StoreFolder, StoreLocked, storeFolderSchema } from "dalbo-facts";
import { lockedBySomebody, steppedClock, timedBy, toldBy, waitOf } from "dalbo-facts/shared-test";
import { LISTS } from "#tests/helpers/listed.ts";
import { fileIn, unmadeFile } from "#tests/helpers/madeFile.ts";
import { describe, expect, it, vi } from "vitest";

/** A read of a store's migrations tried again while it's busy, and for how long (F2; slice-033a). */

const FOUR = LISTS.four;

/** Thrown where something not an Error is, which some libraries throw. */
class NotAnError {
  toString() {
    return "not an error";
  }
}

/** SQLite's codes these tests throw: busy, locked, read-only, malformed, can't open, and the longer ones of some. */
type Errcode = 5 | 6 | 8 | 11 | 14 | 261 | 264 | 266 | 517;

const sqliteError = (errcode: Errcode, message: Error["message"]): Error =>
  Object.assign(new Error(message), { errcode });

const FOLDER: StoreFolder = storeFolderSchema.parse("/stores/a");

/** The file a stubbed read is of. */
const HELD = fileIn(FOLDER);

/** Throws `error`, an Error or not: by a signal, which throws whatever it was given. */
const throwing = (error: Error | NotAnError) => () => {
  AbortSignal.abort(error).throwIfAborted();
  return FOUR;
};

type Read = Parameters<typeof retried>[1];

describe("what's tried again, and for how long (F2)", () => {
  it("tries SQLite's busy, locked, read-only and can't-open again, and a read the files moved under", async () => {
    // Arrange
    // 261 is busy while the -wal is recovered, 517 busy on a snapshot: busy's extended codes; 264
    // read-only needing a recovery, as a reader with readonly_shm is given
    const codes: readonly Errcode[] = [5, 6, 8, 14, 261, 264, 517];

    // Act, Assert
    for (const errcode of codes) {
      const once = vi
        .fn<Read>(() => FOUR)
        .mockImplementationOnce(throwing(sqliteError(errcode, "for a moment")))
        .mockReturnValueOnce(null);
      const ended = await retried(HELD, once, {
        lockWait: waitOf(1000),
        timing: timedBy(steppedClock()),
      });
      expect(ended).toStrictEqual({ migrations: FOUR });
      expect(once).toHaveBeenCalledTimes(3);
    }
  });
});

describe("what's said once the wait is out (F2)", () => {
  it("says it waited, and for what, once the wait is out", async () => {
    // Arrange
    const cantOpen = throwing(sqliteError(14, "unable to open database file"));
    const clock = steppedClock();

    // Act
    const shut = await retried(HELD, cantOpen, { lockWait: waitOf(20), timing: timedBy(clock) });

    // Assert
    expect(shut).toStrictEqual({
      unreadable: "unable to open database file, still after 20 ms",
      problem: { is: "sqlite", number: 14 },
    });
    expect(clock.slept).toStrictEqual(Array.from({ length: 10 }, () => 2));

    // Act
    const moving = await retried(HELD, () => null, {
      lockWait: waitOf(20),
      timing: timedBy(steppedClock()),
    });

    // Assert
    expect(moving).toStrictEqual({
      unreadable: "the files kept changing while they were read, still after 20 ms",
      problem: { is: "other", name: "KeptChanging" },
    });
  });

  it("says SQLite's lock was held, never that the file can't be read, once the wait is out (slice-033)", async () => {
    // Arrange
    const codes: readonly Errcode[] = [5, 261];

    // Act, Assert
    for (const errcode of codes) {
      const busy = throwing(sqliteError(errcode, "database is locked"));
      const refusal = lockedBySomebody(FOLDER, waitOf(20).ms(), "sqlite");
      const ending = retried(HELD, busy, { lockWait: waitOf(20), timing: timedBy(steppedClock()) });
      await expect(ending).rejects.toThrow(refusal);
    }
  });
});

describe("what isn't tried again (F2)", () => {
  it("is unreadable at once, an error without SQLite's code too", async () => {
    // Arrange
    const once = vi.fn<Read>(throwing(sqliteError(11, "database disk image is malformed")));

    // Act
    const malformed = await retried(HELD, once, {
      lockWait: waitOf(1000),
      timing: timedBy(steppedClock()),
    });

    // Assert
    expect(malformed).toStrictEqual({
      unreadable: "database disk image is malformed",
      problem: { is: "sqlite", number: 11 },
    });
    expect(once).toHaveBeenCalledTimes(1);

    // Arrange
    const wordless = Object.assign(new Error("none"), { message: "" });

    // Act, Assert
    const unnumbered = { is: "other", name: "Error" };
    for (const { error, unreadable, problem } of [
      {
        error: sqliteError(266, "disk I/O error"),
        unreadable: "disk I/O error",
        problem: { is: "sqlite", number: 266 },
      },
      { error: new Error("no code"), unreadable: "no code", problem: unnumbered },
      { error: new NotAnError(), unreadable: "not an error", problem: unnumbered },
      { error: wordless, unreadable: "no words given", problem: unnumbered },
    ]) {
      const ended = await retried(HELD, throwing(error), {
        lockWait: waitOf(1000),
        timing: timedBy(steppedClock()),
      });
      expect(ended).toStrictEqual({ unreadable, problem });
    }
  });
});

const WAITED = { what: "waited", lock: "sqlite", ms: 5 };
const REFUSED = { what: "refused", lock: "sqlite", ms: null };

/** A look busy at its first `tries`, on a clock moved by its own waits: how it ends, and what's told of it. */
const looking = (tries: Parameters<typeof waitOf>[0], waitMs: Parameters<typeof waitOf>[0]) => {
  const { timing, told } = toldBy(steppedClock());
  const once = vi.fn<Read>(() => []);
  for (const busy of Array.from({ length: tries }, () => sqliteError(5, "database is locked")))
    once.mockImplementationOnce(throwing(busy));
  const file = unmadeFile();
  return { ending: retried(file, once, { lockWait: waitOf(waitMs), timing }), told };
};

describe("a look at the migrations, told once as it ends", () => {
  it("nothing when no try was busy; its whole wait when some were", async () => {
    // Act
    const quick = looking(0, 100);
    await quick.ending;

    // Assert
    expect(quick.told).toStrictEqual([]);

    // Act
    const { ending, told } = looking(3, 100);
    const ended = await ending;

    // Assert
    expect(ended).toStrictEqual({ migrations: [] });
    expect(told).toStrictEqual([{ ...WAITED, ms: 6 }]);
  });

  it("its wait, then the refusal, busy past it", async () => {
    // Arrange
    const { ending, told } = looking(99, 10);

    // Act, Assert
    await expect(ending).rejects.toThrow(StoreLocked);
    expect(told).toStrictEqual([{ ...WAITED, ms: 10 }, REFUSED]);
  });
});
