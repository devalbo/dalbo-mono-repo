import { createRun, Name } from "@evolu/common";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notingDriver, watchingWorkers, workerStopped } from "#src/faults/workerFaults.ts";
import { READ_ONLY } from "./seen.ts";

const THEIRS = Name.orThrow("dalbo-db-cl-a");

/** Evolu's driver, asked for a file it can't open. */
const notOpened = async (): Promise<void> => {
  const driver = notingDriver(() => () => Promise.reject(new Error("file is not a database")));
  await using run = createRun();
  await driver(THEIRS)(run);
};

describe("a worker of Evolu's that stops", () => {
  it("ends every open database's calls, naming the one it couldn't open", async () => {
    // Arrange
    using one = watchingWorkers();
    using other = watchingWorkers();
    await expect(notOpened()).rejects.toThrow("file is not a database");

    // Act
    workerStopped(READ_ONLY);

    // Assert
    const said = { name: "WorkerStoppedError", database: THEIRS, errcode: 1544 };
    await expect(one.stopped).rejects.toMatchObject(said);
    await expect(other.stopped).rejects.toMatchObject(said);
  });

  it("names none when it stops of something else, whatever one before it couldn't open", async () => {
    // Arrange
    using before = watchingWorkers();
    await expect(notOpened()).rejects.toThrow("file is not a database");
    workerStopped(READ_ONLY);
    await expect(before.stopped).rejects.toMatchObject({ database: THEIRS });
    using after = watchingWorkers();

    // Act
    workerStopped(new Error("it broke"));

    // Assert
    await expect(after.stopped).rejects.toMatchObject({ database: null, errcode: null });
  });
});

describe("a worker that stops with no database open", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is thrown outside any call, as Evolu does it, so it's never lost", () => {
    // Arrange
    watchingWorkers()[Symbol.dispose]();
    const later = vi.spyOn(globalThis, "queueMicrotask").mockReturnValue();
    const broke = new Error("it broke");

    // Act
    workerStopped(broke);

    // Assert
    const [[thrown] = []] = later.mock.calls;
    expect(thrown).toThrow(broke);
  });
});
