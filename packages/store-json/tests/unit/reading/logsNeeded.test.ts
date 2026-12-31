import { FACTS } from "dalbo-facts";
import { factOf, KIND_NAMES } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { type JsonStorage, keepingOver, type MemoryFileOps } from "#shared-test/index.ts";
import { FILES, FOLDERS, logFor, ME, textIn, withEveryKind } from "#tests/helpers/everyFolder.ts";
import { everyPageOver, madeUp } from "#tests/helpers/madeUp.ts";

/** What each read of an open store opens: its kinds' folders of logs and nothing else, or every one (slice-070a, Designs 2, 3 and 6). */

/** The logs read, and the folders listed, from now. */
const opening = ({ ops }: Pick<MemoryFileOps, "ops">) => {
  const [reads, lists] = [vi.spyOn(ops, "read"), vi.spyOn(ops, "list")];
  return {
    logs: () => new Set(reads.mock.calls.map(([path]) => path).filter((path) => FILES.isLog(path))),
    folders: () => new Set(lists.mock.calls.map(([folder]) => folder)),
  };
};
const everyLogOf = ({ files }: Pick<JsonStorage, "files">) =>
  new Set([...files.keys()].filter((path) => FILES.isLog(path)));

/** A store with a row of every kind, opened, and what it opens from then on. */
const opened = async () => {
  const storage = await withEveryKind();
  const store = await storage.open(ME);
  return { storage, store, seen: opening(storage.last()) };
};

describe.each(FOLDERS)("a read of what's in $folder", ({ folder, kind }) => {
  const own = new Set([FILES.folder(folder)]);

  it("opens that folder alone, listing", async () => {
    // Arrange
    const { store, seen } = await opened();

    // Act
    const rows = await store.list(kind);

    // Assert
    expect(rows).toHaveLength(1);
    expect(seen.folders()).toStrictEqual(own);
    expect(seen.logs()).toStrictEqual(new Set([logFor(kind)]));
  });

  it("opens that folder alone, by id and together", async () => {
    // Arrange
    const { store, seen } = await opened();
    const rows = await store.list(kind);

    // Act
    const byId = await store.everyRowOf(kind, new Set(rows.map(({ id }) => id)));
    const together = await store.readTogether([kind]);

    // Assert
    expect(byId).toStrictEqual(rows);
    expect(together.list(kind)).toStrictEqual(rows);
    expect(seen.folders()).toStrictEqual(own);
    expect(seen.logs()).toStrictEqual(new Set([logFor(kind)]));
  });
});

describe("kinds of two folders read together", () => {
  it("open those two, and no other", async () => {
    // Arrange
    const { store, seen } = await opened();

    // Act
    await store.readTogether(["sliceAdded", "sliceStateSet", "agentAdded"]);

    // Assert
    expect(seen.folders()).toStrictEqual(new Set([FILES.folder("slices"), FILES.folder("agents")]));
  });
});

describe("what opens every log", () => {
  it("is a write, and what a hold is told was added", async () => {
    // Arrange
    const [writing, holding] = await Promise.all([opened(), opened()]);

    // Act
    await writing.store.write([factOf("agentAdded", {})]);
    await holding.store.addedSince("agentAdded", new Set());

    // Assert
    expect(writing.seen.logs()).toStrictEqual(everyLogOf(writing.storage));
    expect(holding.seen.logs()).toStrictEqual(everyLogOf(holding.storage));
  });

  it("is every row, and every page", async () => {
    // Arrange
    const { storage } = await opened();
    const memory = storage.last();
    const seen = opening(memory);
    await using every = await keepingOver(memory, madeUp(), {}).everyRow();

    // Act
    await every.list("agentAdded");
    const forEveryRow = seen.logs();
    vi.mocked(memory.ops.read).mockClear();
    await everyPageOver(memory.ops, false);

    // Assert
    expect(forEveryRow).toStrictEqual(everyLogOf(storage));
    expect(seen.logs()).toStrictEqual(everyLogOf(storage));
  });
});

describe("the two readings", () => {
  it.each(KIND_NAMES)("give the same rows of %s", async (kind) => {
    // Arrange
    const { storage, store } = await opened();
    await using every = await keepingOver(storage.last(), madeUp(), {}).everyRow();

    // Act
    const [needed, whole] = await Promise.all([store.list(kind), every.list(kind)]);

    // Assert
    expect(needed).toHaveLength(1);
    expect(needed).toStrictEqual(whole);
  });

  it("check a log once between them, and again where it was gone when its folder was read", async () => {
    // Arrange
    const { storage, store } = await opened();
    const log = logFor("agentAdded");
    const text = textIn(storage, log);
    const checks = vi.spyOn(FACTS.agentAdded, "safeParse");

    // Act
    await store.list("agentAdded");
    await store.list("sliceAdded");
    await store.addedSince("agentAdded", new Set());
    await store.list("agentAdded");
    const once = checks.mock.calls.length;
    storage.files.delete(log);
    const gone = await store.list("agentAdded");
    storage.files.set(log, text);
    const back = await store.list("agentAdded");
    const twice = checks.mock.calls.length;
    checks.mockRestore();

    // Assert
    expect({ once, twice }).toStrictEqual({ once: 1, twice: 2 });
    expect(gone).toStrictEqual([]);
    expect(back).toHaveLength(1);
  });
});
