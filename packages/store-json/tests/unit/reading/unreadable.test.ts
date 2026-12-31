import { factOf } from "dalbo-facts/shared-test";
import { LineUnreadableError } from "dalbo-store-interface";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { type JsonStorage, keepingOver, logged } from "#shared-test/index.ts";
import { logPathSchema } from "#src/logs.ts";
import type { LogFolder } from "#src/reading/logsNeeded.contract.ts";
import {
  caseOf,
  FILES,
  type FolderCase,
  FOLDERS,
  halfARow,
  logFor,
  ME,
  OTHER,
  strayRow,
  textIn,
  withEveryKind,
} from "#tests/helpers/everyFolder.ts";
import { everyPageOver, madeUp } from "#tests/helpers/madeUp.ts";

/** A line that can't be read, or a row in a folder that isn't its kind's, stops what needs its log, and no other (slice-070a, Designs 4 and 5). */

/** One thing wrong with one folder's log. */
interface Wrong extends FolderCase {
  readonly what: "half a row" | "a row of another folder's";
  readonly made: (storage: JsonStorage, at: FolderCase) => void;
}
const WRONG: readonly Wrong[] = FOLDERS.flatMap((at): readonly Wrong[] => [
  { ...at, what: "half a row", made: halfARow },
  { ...at, what: "a row of another folder's", made: strayRow },
]);

/** The store with that wrong in it, opened. */
const spoilt = async (wrong: Wrong) => {
  const storage = await withEveryKind();
  wrong.made(storage, wrong);
  const store = await storage.open(ME);
  return { storage, store };
};

describe.each(WRONG)("$what in $folder", (wrong) => {
  const others = FOLDERS.filter(({ folder }) => folder !== wrong.folder).map(({ kind }) => kind);

  it("refuses each read of a kind that's there", async () => {
    // Arrange
    const { store } = await spoilt(wrong);
    const { kind } = wrong;

    // Act, Assert
    await expect(store.list(kind)).rejects.toThrow(LineUnreadableError);
    await expect(store.everyRowOf(kind, new Set())).rejects.toThrow(LineUnreadableError);
    await expect(store.readTogether([...others, kind])).rejects.toThrow(LineUnreadableError);
  });

  it("refuses no read of any other", async () => {
    // Arrange
    const { store } = await spoilt(wrong);

    // Act
    const listed = await Promise.all(others.map((kind) => store.list(kind)));
    const together = await store.readTogether(others);

    // Assert
    expect(listed.map((rows) => rows.length)).toStrictEqual(others.map(() => 1));
    expect(others.map((kind) => together.list(kind))).toStrictEqual(listed);
  });

  it("refuses a write of any kind, every row and every page, and nothing's changed", async () => {
    // Arrange
    const { storage, store } = await spoilt(wrong);
    const { ops } = storage.last();
    const before = new Map(storage.files);
    await using every = await keepingOver({ ...storage, ops }, madeUp(), {}).everyRow();

    // Act, Assert
    await expect(store.write([factOf("agentAdded", {})])).rejects.toThrow(LineUnreadableError);
    await expect(store.write([factOf("sliceAdded", {})])).rejects.toThrow(LineUnreadableError);
    await expect(every.list("measured")).rejects.toThrow(LineUnreadableError);
    await expect(everyPageOver(ops, false)).rejects.toThrow(LineUnreadableError);
    expect(storage.files).toStrictEqual(before);
  });
});

/** The log of `kind`'s row moved to `to`, whole. */
const moved = (
  storage: Pick<JsonStorage, "files">,
  kind: FolderCase["kind"],
  to: z.input<typeof logPathSchema>,
) => {
  const log = logFor(kind);
  storage.files.set(FILES.at(logPathSchema.parse(to)), textIn(storage, log));
  storage.files.delete(log);
};

describe("a row in a folder that isn't its kind's", () => {
  it.each<readonly [LogFolder, ReturnType<typeof String.raw>]>([
    ["days", "a sliceAdded belongs in store/slices/slice-003a2a/slice.log.jsonl: move it there"],
    ["candidates", "an agentAdded belongs in store/agents/agents.log.jsonl: move it there"],
  ])("in %s, is told where it belongs, by its log and line", async (folder, words) => {
    // Arrange
    const wrong = caseOf(folder);
    const { store } = await spoilt({ ...wrong, what: "a row of another folder's", made: strayRow });
    const log = FILES.fromRoot(FILES.logOf(logFor(wrong.kind)));

    // Act, Assert
    await expect(store.list(wrong.kind)).rejects.toThrow(`${log}, line 1: ${words}`);
  });

  it("is let be in another day's log, or another slice's, where a read of its kind finds it", async () => {
    // Arrange
    const storage = await withEveryKind();
    moved(storage, "repoNamed", "days/2026-12-20.log.jsonl");
    moved(storage, "sliceAdded", "slices/slice-099/slice.log.jsonl");
    const store = await storage.open(ME);

    // Act
    const read = await store.readTogether(["repoNamed", "sliceAdded"]);

    // Assert
    expect(read.list("repoNamed")).toHaveLength(1);
    expect(read.list("sliceAdded")).toHaveLength(1);
  });
});

type OpenOptions = NonNullable<Parameters<JsonStorage["open"]>[1]>;

/** Storage where another's row is added to the days' log at each look a read takes, `at` spoilt first. */
const addedAtEachLook = async (at: FolderCase, options: OpenOptions) => {
  const storage = await withEveryKind();
  halfARow(storage, at);
  const store = await storage.open(ME, options);
  const { ops } = storage.last();
  const list = ops.list.bind(ops);
  const looks = vi.spyOn(ops, "list").mockImplementation((folder) => {
    const minute = String(looks.mock.calls.length).padStart(2, "0");
    const fact = factOf("repoNamed", { atTime: `2026-12-14T10:${minute}:00.000Z` });
    logged(storage.files, [{ ...fact, id: `${minute}AAAAAAAAAAAAAAAAAAAA`, author: OTHER }]);
    return list(folder);
  });
  return { store, looks };
};

/** What a store made again since it was opened says of itself. */
const madeAgain = () => Promise.reject(new Error("made again since"));

describe("a read never settled, and so finished under the lock", () => {
  it("answers, with a line that can't be read in another folder", async () => {
    // Arrange
    const { store, looks } = await addedAtEachLook(caseOf("agents"), {});

    // Act
    const read = await store.readTogether(["repoNamed"]);

    // Assert
    expect(read.list("repoNamed")).toHaveLength(1 + looks.mock.calls.length);
    expect(looks.mock.calls.map(([folder]) => folder)).toStrictEqual(
      looks.mock.calls.map(() => FILES.folder("days")),
    );
  });

  it("is refused where the store was made again since it was opened", async () => {
    // Arrange
    const { store } = await addedAtEachLook(caseOf("agents"), { stillCurrent: madeAgain });

    // Act, Assert
    await expect(store.readTogether(["repoNamed"])).rejects.toThrow("made again since");
  });
});
