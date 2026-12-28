import { createRun, Name } from "@evolu/common";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notingDriver, watchingWorkers, workerStopped } from "#src/faults/workerFaults.ts";

const THEIRS = Name.orThrow("dalbo-db-cl-a");

/** What Evolu's driver throws, asked for a file it can't open. */
const NOT_A_DATABASE = new Error("file is not a database", { cause: { extendedCode: 26 } });
const notOpened = async (): Promise<void> => {
  const driver = notingDriver(() => () => Promise.reject(NOT_A_DATABASE));
  await using run = createRun();
  await driver(THEIRS)(run);
};

describe("a worker of Evolu's that stops", () => {
  it("ends every open database's calls, naming the one it couldn't open", async () => {
    // Arrange
    using one = watchingWorkers();
    using other = watchingWorkers();
    await expect(notOpened()).rejects.toBe(NOT_A_DATABASE);

    // Act
    workerStopped(NOT_A_DATABASE);

    // Assert
    const said = { name: "WorkerStoppedError", database: THEIRS, errcode: 26 };
    await expect(one.stopped).rejects.toMatchObject(said);
    await expect(other.stopped).rejects.toMatchObject(said);
  });

  it("names none when it stops of something else, whatever one before it couldn't open", async () => {
    // Arrange
    using before = watchingWorkers();
    await expect(notOpened()).rejects.toBe(NOT_A_DATABASE);
    workerStopped(NOT_A_DATABASE);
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
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("is thrown outside any call, as Evolu does it, so it's never lost", () => {
    // Arrange
    watchingWorkers()[Symbol.dispose]();
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    const later = vi.spyOn(globalThis, "queueMicrotask").mockReturnValue();
    const broke = new Error("it broke");

    // Act
    workerStopped(broke);
    vi.runAllTimers();

    // Assert
    const [[thrown] = []] = later.mock.calls;
    expect(thrown).toThrow(broke);
  });
});
