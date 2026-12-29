import { setTimeout } from "node:timers/promises";
import { createRun, Name } from "@evolu/common";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notingDriver, watchingWorkers, workerStopped } from "#src/faults/workerFaults.ts";

/**
 * A file that can't be opened, its worker stopping with none of its stores open (slice-033d2): let go only once they were told of that, and else
 * thrown outside any call, so it's never lost (cl-vk7/818).
 */

const folder = "/store/dalbo-db-evolu";
const databaseOf = (name: Name): FilePath => filePathSchema.parse(`${folder}/${name}`);
const ended = vi.fn<() => void>();

/** What Evolu's driver throws, asked for a file it can't open. */
const NOT_A_DATABASE = new Error("file is not a database", { cause: { extendedCode: 26 } });
const notOpened = async (): Promise<void> => {
  const driver = notingDriver(() => () => Promise.reject(NOT_A_DATABASE));
  await using run = createRun();
  await driver(Name.orThrow("dalbo-db-cl-a"))(run);
};

/** A store of `database`, open as its worker stops of `thrown`, told so and closed. */
const toldOf = async (database: FilePath, thrown: Error): Promise<void> => {
  using store = watchingWorkers(database);
  workerStopped(database, ended)(thrown);
  await expect(store.stopped).rejects.toMatchObject({ name: "WorkerStoppedError" });
};

const NOBODY = Name.orThrow("dalbo-db-cl-d");
const OTHERWISE = Name.orThrow("dalbo-db-cl-e");
const ANOTHER = Name.orThrow("dalbo-db-cl-f");

describe("a file that can't be opened, with no store of its database open", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { was: "none was ever told anything", database: NOBODY, before: () => Promise.resolve() },
    {
      was: "one was told of something else",
      database: OTHERWISE,
      before: () => toldOf(databaseOf(OTHERWISE), new Error("it broke")),
    },
    {
      was: "another database's was told so of its own",
      database: ANOTHER,
      before: () => toldOf(databaseOf(Name.orThrow("dalbo-db-cl-g")), NOT_A_DATABASE),
    },
  ])("is thrown outside any call where $was", async ({ database, before }) => {
    // Arrange
    await expect(notOpened()).rejects.toBe(NOT_A_DATABASE);
    await before();
    const later = vi.spyOn(globalThis, "queueMicrotask").mockReturnValue();

    // Act
    workerStopped(databaseOf(database), ended)(NOT_A_DATABASE);
    await setTimeout(5);

    // Assert
    const [[thrown] = []] = later.mock.calls;
    expect(thrown).toThrow(NOT_A_DATABASE);
  });
});
