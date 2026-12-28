import { rm, writeFile } from "node:fs/promises";
import { type DalboFacts, realClock, relayAddressSchema } from "dalbo-facts";
import { sliceAddedFact, steppedClock, wsAt } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import type { EvoluDatabase } from "#src/evoluLook.ts";
import { openEvoluReader } from "#src/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import { evoluFileOf, evoluFileSchema } from "#src/node/files.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import { AGENT_A, AGENT_B, freshFolder, running } from "#tests/helpers/evoluFolder.ts";

/** What a store of it is opened with. */
type Given = Parameters<typeof openEvoluStore>[1];

/** Opened as its own author's, and read once: Evolu opens the file only then. */
const readAsOwn = async (options: Given) => {
  await using store = await openEvoluStore(DALBO_EVOLU, options);
  return await store.idsOf("sliceAdded");
};

/** Whether the process had the file open before it was spoilt. */
interface Before {
  readonly isOpen: boolean;
}

/**
 * An author's database made whole, then written over with what's no database: what it's opened with, and its file. Made by a
 * platform of its own, so nothing here has it open: `isOpen`, it was opened first, and the process's own platform still has it.
 */
const spoilt = async ({ isOpen }: Before) => {
  const folder = freshFolder();
  const options = {
    folder,
    author: AGENT_A,
    relay: relayAddressSchema.parse(wsAt("127.0.0.1:9/")),
    clock: realClock,
    running,
  };
  await madeWhole(DALBO_EVOLU.tables, options, running);
  if (isOpen) await readAsOwn(options);
  const found = await evoluFileOf(folder, AGENT_A);
  const file = evoluFileSchema.parse(found);
  await rm(`${file}-wal`, { force: true });
  await rm(`${file}-shm`, { force: true });
  await writeFile(file, "not a database\n");
  return { options, file };
};

/** Read as another author's. */
const readAsAnother = async (options: Given) => {
  await using store = await openEvoluReader(DALBO_EVOLU, options);
  return await store.idsOf("sliceAdded");
};

describe("an author's file that's no database", () => {
  it.each([
    { what: "read as another author's", read: readAsAnother, isOpen: false },
    { what: "read as its own", read: readAsOwn, isOpen: false },
    { what: "spoilt while this process has it open", read: readAsOwn, isOpen: true },
  ])("is named, with SQLite's number: $what", async ({ read, isOpen }) => {
    // Arrange
    const { options, file } = await spoilt({ isOpen });

    // Act
    const reading = read(options);

    // Assert
    const said = { name: "EvoluUnreadableError", file, errcode: 26 };
    await expect(reading).rejects.toMatchObject(said);
  });
});

describe("the stores beside an author's file that's no database", () => {
  it("ends the calls of a store that was open beside it, naming the file that's spoilt", async () => {
    // Arrange
    const { options, file } = await spoilt({ isOpen: false });
    await using beside = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });
    await expect(readAsAnother(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    const read = beside.idsOf("sliceAdded");

    // Assert
    await expect(read).rejects.toMatchObject({ name: "EvoluUnreadableError", file, errcode: 26 });
  });

  it("stops no store opened after it", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    await expect(readAsOwn(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    await using next = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });

    // Assert
    await expect(next.list("sliceAdded")).resolves.toStrictEqual([]);
  });
});

type Store = EvoluDatabase<DalboFacts>;

describe("each call of a store that was open beside an author's file that's no database", () => {
  it.each([
    { what: "list", asked: (store: Store) => store.list("sliceAdded") },
    { what: "idsOf", asked: (store: Store) => store.idsOf("sliceAdded") },
    { what: "rowsOf", asked: (store: Store) => store.rowsOf("sliceAdded", new Set()) },
    {
      what: "everyRowOf",
      asked: (store: Store) => store.everyRowOf("sliceAdded", new Set()),
    },
    { what: "write", asked: (store: Store) => store.write([sliceAddedFact()]) },
    { what: "keep", asked: (store: Store) => store.keep([]) },
  ])("ends, naming the file: $what", async ({ asked }) => {
    // Arrange
    const { options, file } = await spoilt({ isOpen: false });
    await using beside = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });
    await expect(readAsAnother(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    const asking = asked(beside);

    // Assert
    await expect(asking).rejects.toMatchObject({ name: "EvoluUnreadableError", file, errcode: 26 });
  });
});

describe("what a stop leaves behind it", () => {
  it("is the working folder as it was, once an open it ended has thrown", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    const before = process.cwd();

    // Act
    await expect(readAsOwn(options)).rejects.toMatchObject({ errcode: 26 });

    // Assert
    expect(process.cwd()).toBe(before);
  });

  it("is a close that waits for no sync, by a clock that never moves", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    const still = { ...options, author: AGENT_B, clock: steppedClock() };
    const beside = await openEvoluStore(DALBO_EVOLU, still);
    await expect(readAsAnother(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    const closing = beside[Symbol.asyncDispose]();

    // Assert
    await expect(closing).resolves.toBeUndefined();
  });
});
