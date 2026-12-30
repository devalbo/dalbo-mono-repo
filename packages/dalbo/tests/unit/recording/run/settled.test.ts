import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake, FakeOptions } from "#tests/helpers/fakeContext.ts";
import { pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { TRIO_SEEN } from "#tests/helpers/sets/trio.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { PENDING, pendingIn, ranIn } from "#tests/unit/recording/pendingRows.ts";

/** Which stores a waiting run is still to reach, as each write lacks one or another (slice-062e, Design 7). */

/** Why each run was: what tells them apart. */
type Why = "first" | "second" | "third";

const add = (fake: Fake, why: Why) => cli(fake, "slice", "add", "--name", why, "--because", why);

/** Another command's workspace, what `before` left waiting there. */
const following = (before: Fake, options: FakeOptions): Fake => {
  const next = workspace(options);
  next.files.set(PENDING, pendingText(before, PENDING));
  return next;
};

/** The runs waiting: why each was, and the stores it's to reach, as a line of the file says them. */
const waitingIn = (fake: Fake) =>
  pendingIn(fake).map((row) => [
    row?.fact.invokedBecause,
    row?.missing?.map(({ shown }) => shown) ?? null,
  ]);

const alone = (store: HeldStore): FakeOptions => ({ store, seen: TRIO_SEEN });

describe("a run written into one store of three at a time", () => {
  it("waits for those it hasn't reached, and no longer once it's in the third", async () => {
    // Arrange
    const inSqlite = workspace(alone("sqlite"));
    await add(inSqlite, "first");
    const inEvolu = following(inSqlite, alone("evolu"));

    // Act
    await add(inEvolu, "second");

    // Assert
    expect(waitingIn(inEvolu)).toStrictEqual([
      ["first", [JSONL_FS]],
      ["second", ["sqlite", JSONL_FS]],
    ]);

    // Act
    const inJson = following(inEvolu, alone(JSONL_FS));
    await add(inJson, "third");

    // Assert
    expect(waitingIn(inJson)).toStrictEqual([
      ["second", ["sqlite"]],
      ["third", ["sqlite", "evolu"]],
    ]);
  });
});

describe("a run waiting for a store the workspace has given up", () => {
  it("is let go at the next write", async () => {
    // Arrange
    const three = workspace(alone("sqlite"));
    await add(three, "first");
    const two = following(three, {});

    // Act
    await add(two, "second");

    // Assert
    expect(waitingIn(two)).toStrictEqual([]);
    expect(ranIn(two, "evolu")).toStrictEqual(["slice add done", "slice add done"]);
  });
});

describe("the pending file, as another dalbo reads it", () => {
  it("names each store by its word, as it always has", async () => {
    // Arrange
    const fake = workspace(alone("sqlite"));

    // Act
    await add(fake, "first");

    // Assert
    expect(pendingText(fake, PENDING)).toContain('"missing":["evolu","jsonl-fs"]');
  });
});

describe("a run a write couldn't settle", () => {
  it("is in each store once, though SQLite's COMMIT failed when Evolu had it", async () => {
    // Arrange
    const fake = workspace({ failingCommit: true, failTimes: 1 });
    await cli(fake, "slices", "--because", "first");

    // Act
    const failed = await add(fake, "second");
    const copied = await cli(fake, "facts", "copy", "--because", "second");
    const added = await add(fake, "third");

    // Assert
    expect([failed.code === 0, copied.code, added.code]).toStrictEqual([false, 0, 0]);
    // The failed one's own row went in with its write, and its refusal's after it.
    const each = [
      "facts copy done",
      "slice add done",
      "slice add done",
      "slice add refused",
      "slices done",
    ];
    expect(ranIn(fake, "sqlite").toSorted()).toStrictEqual(each);
    expect(ranIn(fake, "evolu").toSorted()).toStrictEqual(each);
    expect(waitingIn(fake)).toStrictEqual([]);
  });
});
