import {
  type DalboFacts,
  type FactStore,
  type HeldStore,
  JSONL_FS,
  type Readings,
} from "dalbo-facts";
import { idOf } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { OTHER } from "#tests/helpers/notes.ts";
import { combining, ME, togetherBy, TRIO } from "#tests/helpers/together.ts";
import { ALL, NEXT, rowBy, STOPPED, stoppedBy, type StoppedIn } from "#tests/helpers/stopped.ts";

/** What a read gives where a write was stopped: its rows, by its note, and nothing written (slice-062g, Design 6). */

type Read = FactStore<DalboFacts> & Readings<DalboFacts>;
type Asks = (parity: Read) => Promise<readonly { readonly sliceName: typeof NEXT.sliceName }[]>;

const listed: Asks = (parity) => parity.list("sliceAdded");
const together: Asks = (parity) =>
  parity.readTogether(["sliceAdded"]).then((read) => read.list("sliceAdded"));
const WAYS: readonly (readonly [Asks])[] = [[listed], [together]];

/** With what's called each time SQLite's lock is taken. */
const locksCounted = (over: readonly HeldStore[]) => {
  const atSqlite = vi.fn<() => Promise<void>>().mockResolvedValue();
  const given: StoppedIn = { ...ALL, over, steps: { atSqlite } };
  return { atSqlite, given };
};

/** Somebody else's write that Evolu waits for them to give it, looked at by a write of mine. */
const waiting = async (over: readonly HeldStore[]) => {
  const { atSqlite, given } = locksCounted(over);
  const [first = "sqlite"] = over;
  const stopped = await stoppedBy(OTHER, [first], given);
  await stopped.parity.write([NEXT]);
  atSqlite.mockClear();
  return { ...stopped, atSqlite, metBefore: stopped.notes.met.length };
};

describe("a read, with a write that was stopped", () => {
  it.each(WAYS)("gives its row, and leaves the stores and the note as they were", async (asks) => {
    // Arrange
    const { atSqlite, given } = locksCounted(TRIO);
    const { parity, notes, holders } = await stoppedBy(ME, [JSONL_FS], given);

    // Act
    const rows = await asks(parity);

    // Assert
    expect(rows).toMatchObject([{ sliceName: "stopped" }]);
    expect(atSqlite).toHaveBeenCalledTimes(1);
    expect(notes.met).toMatchObject([{ is: "next-write-finishes", note: { by: ME } }]);
    expect(notes.found()).toMatchObject([{ note: { is: "going" } }]);
    await expect(holders()).resolves.toStrictEqual([JSONL_FS]);
  });

  it.each(WAYS)("that its author alone can finish, takes no lock", async (asks) => {
    // Arrange
    const { parity, notes, atSqlite, metBefore } = await waiting(TRIO);

    // Act
    const rows = await asks(parity);

    // Assert
    expect(new Set(rows.map(({ sliceName }) => sliceName))).toStrictEqual(
      new Set<(typeof rows)[number]["sliceName"]>([NEXT.sliceName, STOPPED.sliceName]),
    );
    expect(atSqlite).not.toHaveBeenCalled();
    expect(notes.met.slice(metBefore)).toMatchObject([{ is: "waits-for-its-author" }]);
  });

  it("gives it to a command's second reading too, under the lock", async () => {
    // Arrange
    const { parity } = await waiting(["sqlite", "evolu"]);

    // Act
    const since = await parity.exclusive(() => parity.addedSince("sliceAdded", new Set()));

    // Assert
    expect(since.rows).toHaveLength(2);
  });
});

describe("rows asked for by their ids", () => {
  it("are given once each under the lock, whichever stores have them, though another row is a gap", async () => {
    // Arrange
    const { parity, alone } = togetherBy({}, TRIO, combining());
    await alone.evolu.keep([rowBy(ME)]);
    const next = { id: idOf(NEXT, ME), author: ME, fact: NEXT };
    await alone.sqlite.keep([next]);
    await alone[JSONL_FS].keep([next]);

    // Act
    const mine = await parity.exclusive(() =>
      parity.everyRowOf("sliceAdded", new Set([rowBy(ME).id])),
    );
    const both = await parity.everyRowOf("sliceAdded", new Set([rowBy(ME).id, next.id]));

    // Assert
    expect(mine).toMatchObject([{ id: rowBy(ME).id, sliceName: "stopped" }]);
    expect(both).toHaveLength(2);
  });
});
