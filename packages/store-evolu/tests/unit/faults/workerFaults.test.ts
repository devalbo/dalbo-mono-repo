import { setTimeout } from "node:timers/promises";
import { createRun, Name } from "@evolu/common";
import { filePathSchema } from "dalbo-facts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notingDriver, watchingWorkers, workerStopped } from "#src/faults/workerFaults.ts";

const THEIRS = Name.orThrow("dalbo-db-cl-a");
const DATABASE = filePathSchema.parse("/store/dalbo-db-evolu/dalbo-db-cl-a");
const ANOTHER = filePathSchema.parse("/store/dalbo-db-evolu/dalbo-db-cl-b");
const ended = (): void => undefined;

/** What Evolu's driver throws, asked for a file it can't open. */
const NOT_A_DATABASE = new Error("file is not a database", { cause: { extendedCode: 26 } });
const notOpened = async (): Promise<void> => {
  const driver = notingDriver(() => () => Promise.reject(NOT_A_DATABASE));
  await using run = createRun();
  await driver(THEIRS)(run);
};

describe("a worker of Evolu's that stops", () => {
  it("ends the calls of every open store of its database, naming the one it couldn't open", async () => {
    // Arrange
    using one = watchingWorkers(DATABASE);
    using other = watchingWorkers(DATABASE);
    await expect(notOpened()).rejects.toBe(NOT_A_DATABASE);

    // Act
    workerStopped(DATABASE, ended)(NOT_A_DATABASE);

    // Assert
    const said = { name: "WorkerStoppedError", database: THEIRS, errcode: 26 };
    await expect(one.stopped).rejects.toMatchObject(said);
    await expect(other.stopped).rejects.toMatchObject(said);
  });

  it("names none when it stops of something else, whatever one before it couldn't open", async () => {
    // Arrange
    using before = watchingWorkers(DATABASE);
    await expect(notOpened()).rejects.toBe(NOT_A_DATABASE);
    workerStopped(DATABASE, ended)(NOT_A_DATABASE);
    await expect(before.stopped).rejects.toMatchObject({ database: THEIRS });
    using after = watchingWorkers(DATABASE);

    // Act
    workerStopped(DATABASE, ended)(new Error("it broke"));

    // Assert
    await expect(after.stopped).rejects.toMatchObject({ database: null, errcode: null });
  });
});

/** After the timer that a stop is told by has run. */
const nextTurn = async () => {
  await setTimeout(5);
  return "nothing told";
};

describe("a worker that stops, and what isn't its own", () => {
  it("isn't told to another database's store", async () => {
    // Arrange
    using its = watchingWorkers(DATABASE);
    using another = watchingWorkers(ANOTHER);

    // Act
    workerStopped(DATABASE, ended)(NOT_A_DATABASE);
    const first = await Promise.race([another.over, nextTurn()]);

    // Assert
    expect(first).toBe("nothing told");
    await expect(its.over).resolves.toBe("done");
  });

  it("is told the once, so a store opened since isn't ended by the platform before", async () => {
    // Arrange
    const gone = vi.fn<() => void>();
    const report = workerStopped(DATABASE, gone);
    const before = watchingWorkers(DATABASE);
    report(NOT_A_DATABASE);
    await expect(before.stopped).rejects.toMatchObject({ errcode: 26 });
    before[Symbol.dispose]();
    using since = watchingWorkers(DATABASE);

    // Act
    report(NOT_A_DATABASE);
    const first = await Promise.race([since.over, nextTurn()]);

    // Assert
    expect(first).toBe("nothing told");
    expect(gone).toHaveBeenCalledTimes(1);
  });
});

describe("a worker that stops with no database open", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("is let go where its file can't be opened, and its stores were told so by a platform before", async () => {
    // Arrange
    const spoilt = filePathSchema.parse("/store/dalbo-db-evolu/dalbo-db-cl-c");
    const later = vi.spyOn(globalThis, "queueMicrotask");
    await expect(notOpened()).rejects.toBe(NOT_A_DATABASE);
    const told = watchingWorkers(spoilt);
    workerStopped(spoilt, ended)(NOT_A_DATABASE);
    await expect(told.stopped).rejects.toMatchObject({ errcode: 26 });
    told[Symbol.dispose]();
    later.mockReset();

    // Act
    workerStopped(spoilt, ended)(NOT_A_DATABASE);
    await nextTurn();

    // Assert
    expect(later).not.toHaveBeenCalled();
  });

  it("is thrown outside any call, as Evolu does it, so it's never lost", () => {
    // Arrange
    watchingWorkers(DATABASE)[Symbol.dispose]();
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    const later = vi.spyOn(globalThis, "queueMicrotask").mockReturnValue();
    const broke = new Error("it broke");

    // Act
    workerStopped(DATABASE, ended)(broke);
    vi.runAllTimers();

    // Assert
    const [[thrown] = []] = later.mock.calls;
    expect(thrown).toThrow(broke);
  });
});
