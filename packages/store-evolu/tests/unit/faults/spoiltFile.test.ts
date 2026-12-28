import { rm, writeFile } from "node:fs/promises";
import { realClock, relayAddressSchema } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { openEvoluReader } from "#src/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import { evoluFileOf, evoluFileSchema } from "#src/node/files.ts";
import { AGENT_A, AGENT_B, freshFolder, running } from "#tests/helpers/evoluFolder.ts";

/** An author's database made whole and closed, then written over with what's no database: what it's opened with, and its file. */
const spoilt = async () => {
  const folder = freshFolder();
  const options = {
    folder,
    author: AGENT_A,
    relay: relayAddressSchema.parse(wsAt("127.0.0.1:9/")),
    clock: realClock,
    running,
  };
  const store = await openEvoluStore(DALBO_EVOLU, options);
  await store[Symbol.asyncDispose]();
  const found = await evoluFileOf(folder, AGENT_A);
  const file = evoluFileSchema.parse(found);
  await rm(`${file}-wal`, { force: true });
  await rm(`${file}-shm`, { force: true });
  await writeFile(file, "not a database\n");
  return { options, file };
};

/** Opened as its own author's, and read once: Evolu opens the file only then. */
const readAsOwn = async (options: Awaited<ReturnType<typeof spoilt>>["options"]) => {
  await using store = await openEvoluStore(DALBO_EVOLU, options);
  return await store.idsOf("sliceAdded");
};

describe("an author's file that's no database", () => {
  it("is named, with SQLite's number, when it's read as another author's", async () => {
    // Arrange
    const { options, file } = await spoilt();

    // Act
    const read = async () => {
      await using store = await openEvoluReader(DALBO_EVOLU, options);
      return await store.list("sliceAdded");
    };

    // Assert
    await expect(read()).rejects.toMatchObject({ name: "EvoluUnreadableError", file, errcode: 26 });
  });

  it("is named when it's opened as its own, or first read", async () => {
    // Arrange
    const { options, file } = await spoilt();

    // Act
    const read = readAsOwn(options);

    // Assert
    await expect(read).rejects.toMatchObject({ name: "EvoluUnreadableError", file, errcode: 26 });
  });
});

describe("the stores beside an author's file that's no database", () => {
  it("ends the calls of a store that was open beside it, naming the file that's spoilt", async () => {
    // Arrange
    const { options, file } = await spoilt();
    await using beside = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });
    await using reader = await openEvoluReader(DALBO_EVOLU, options).catch(() => null);

    // Act
    const read = async () => [await reader?.list("sliceAdded"), await beside.list("sliceAdded")];

    // Assert
    await expect(read()).rejects.toMatchObject({ name: "EvoluUnreadableError", file, errcode: 26 });
  });

  it("stops no store opened after it", async () => {
    // Arrange
    const { options } = await spoilt();
    await expect(readAsOwn(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    await using next = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });

    // Assert
    await expect(next.list("sliceAdded")).resolves.toStrictEqual([]);
  });
});
