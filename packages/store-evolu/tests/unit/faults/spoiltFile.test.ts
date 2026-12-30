import { rm, writeFile } from "node:fs/promises";
import { setTimeout } from "node:timers/promises";
import { agentSchema, type DalboFacts, realClock, relayAddressSchema } from "dalbo-facts";
import { sliceAddedFact, steppedClock, wsAt } from "dalbo-facts/shared-test";
import {
  DALBO_EVOLU,
  type EvoluDatabase,
  evoluFileOf,
  evoluFileSchema,
  madeWhole,
  openEvoluReader,
  openEvoluStore,
} from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { workerStopped } from "#src/faults/workerFaults.ts";
import { databaseOf } from "#src/node/files.ts";
import { AGENT_A, AGENT_B, freshFolder, running } from "#tests/helpers/evoluFolder.ts";
import { READ_ONLY } from "./seen.ts";

const AGENT_C = agentSchema.parse("agent-c");

/** What a store of it is opened with. */
type Given = Parameters<typeof openEvoluStore>[1];

/** Opened as its own author's, and read once: Evolu opens the file only then. */
const readAsOwn = async (options: Given) => {
  await using store = await openEvoluStore(DALBO_EVOLU, options);
  return await store.idsOf("sliceAdded");
};

/** Opened as its own author's, and one fact written. */
const writtenOnce = async (options: Given) => {
  await using store = await openEvoluStore(DALBO_EVOLU, options);
  await store.write([sliceAddedFact({})]);
};

/** Whether the process had the file open before it was spoilt. */
interface Before {
  readonly isOpen: boolean;
}

/**
 * An author's database made whole, then written over with what's no database: what it's opened with, and its file. Made by a
 * platform of its own, so nothing here has it open: `isOpen`, it was opened first, and its author's platform still has it.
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
    const said = {
      name: "StoreUnreadableError",
      failed: { is: "database", author: AGENT_A, files: [file] },
      errcode: 26,
    };
    await expect(reading).rejects.toMatchObject(said);
  });
});

describe("the open of a file that's no database", () => {
  it("is refused itself, and no store given", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });

    // Act
    const opening = openEvoluStore(DALBO_EVOLU, options);

    // Assert
    await expect(opening).rejects.toMatchObject({ name: "StoreUnreadableError", errcode: 26 });
  });
});

type Store = EvoluDatabase<DalboFacts>;

/** Every call of a store, and what it gives where nobody has written: a write, how many rows it kept. */
const CALLS = [
  { what: "list", asked: (store: Store) => store.list("sliceAdded"), gives: [] },
  { what: "idsOf", asked: (store: Store) => store.idsOf("sliceAdded"), gives: new Set() },
  { what: "rowsOf", asked: (store: Store) => store.rowsOf("sliceAdded", new Set()), gives: [] },
  {
    what: "everyRowOf",
    asked: (store: Store) => store.everyRowOf("sliceAdded", new Set()),
    gives: [],
  },
  {
    what: "write",
    asked: async (store: Store) => {
      const { written } = await store.write([sliceAddedFact({})]);
      return written;
    },
    gives: 1,
  },
  {
    what: "keep",
    asked: async (store: Store) => {
      const { written } = await store.keep([]);
      return written;
    },
    gives: 0,
  },
];

describe("another author's store, open beside a file that's no database", () => {
  it.each(CALLS)("answers as if nothing had happened: $what", async ({ asked, gives }) => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    await using beside = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });
    await expect(readAsAnother(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    const asking = asked(beside);

    // Assert
    await expect(asking).resolves.toStrictEqual(gives);
  });

  it("has its rows when it's opened again", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    const theirs = { ...options, author: AGENT_B };
    {
      await using beside = await openEvoluStore(DALBO_EVOLU, theirs);
      await expect(readAsAnother(options)).rejects.toMatchObject({ errcode: 26 });
      await beside.write([sliceAddedFact({})]);
    }

    // Act
    const ids = await readAsAnother(theirs);

    // Assert
    expect(ids.size).toBe(1);
  });
});

describe("another author's store, opened after a file that's no database, or with it", () => {
  it("opens after it, and is read", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    await expect(readAsOwn(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    await using next = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });

    // Assert
    await expect(next.list("sliceAdded")).resolves.toStrictEqual([]);
  });

  it("opens, reads and closes when both are opened at once", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });

    // Act
    const both = await Promise.allSettled([
      readAsOwn(options),
      readAsOwn({ ...options, author: AGENT_B }),
    ]);

    // Assert
    expect(both).toMatchObject([
      { status: "rejected", reason: { errcode: 26 } },
      { status: "fulfilled", value: new Set() },
    ]);
  });
});

describe("two authors' stores opened at once, neither there yet", () => {
  it("have each its own file, with its own rows when they're opened again", async () => {
    // Arrange
    const { options: given } = await spoilt({ isOpen: false });
    const both = [AGENT_B, AGENT_C].map((author) => ({ ...given, author }));

    // Act
    await Promise.all(both.map((options) => writtenOnce(options)));

    // Assert
    const files = await Promise.all(both.map(({ folder, author }) => evoluFileOf(folder, author)));
    const [ofB, ofC] = await Promise.all(both.map((options) => readAsAnother(options)));
    expect(files).not.toContain(null);
    expect([ofB?.size, ofC?.size]).toStrictEqual([1, 1]);
  });
});

/** What only reads: the calls a reader answers. */
const READS = CALLS.filter(({ what }) => !["write", "keep"].includes(what));

describe("a second reader of the author whose file is no database", () => {
  it.each(READS)("has each call ended, naming the file: $what", async ({ asked }) => {
    // Arrange
    const { options, file } = await spoilt({ isOpen: false });
    await using second = await openEvoluReader(DALBO_EVOLU, options);
    await expect(readAsAnother(options)).rejects.toMatchObject({ errcode: 26 });

    // Act
    const asking = asked(second);

    // Assert
    await expect(asking).rejects.toMatchObject({
      name: "StoreUnreadableError",
      failed: { is: "database", author: AGENT_A, files: [file] },
      errcode: 26,
    });
  });
});

/** An author's store, sound and open, told that its worker stopped. */
const toldOfAStop = async (more: Pick<Given, "clock">) => {
  const { options } = await spoilt({ isOpen: false });
  const theirs = { ...options, ...more, author: AGENT_B };
  const store = await openEvoluStore(DALBO_EVOLU, theirs);
  workerStopped(databaseOf(theirs.folder, AGENT_B))(READ_ONLY);
  await setTimeout(1);
  return store;
};

describe("an open store whose worker has stopped", () => {
  it.each(CALLS)("has each call ended, with SQLite's number: $what", async ({ asked }) => {
    // Arrange
    await using store = await toldOfAStop({ clock: realClock });

    // Act
    const asking = asked(store);

    // Assert
    await expect(asking).rejects.toMatchObject({ name: "StoreUnreadableError", errcode: 1544 });
  });

  it("closes, waiting for no sync, by a clock that never moves", async () => {
    // Arrange
    const store = await toldOfAStop({ clock: steppedClock(0) });

    // Act
    const closing = store[Symbol.asyncDispose]();

    // Assert
    await expect(closing).resolves.toBeUndefined();
  });
});

describe("the working folder", () => {
  it("is as it was while a store is open, and once an open has thrown", async () => {
    // Arrange
    const { options } = await spoilt({ isOpen: false });
    const before = process.cwd();

    // Act
    await using beside = await openEvoluStore(DALBO_EVOLU, { ...options, author: AGENT_B });
    await beside.idsOf("sliceAdded");
    const whileOpen = process.cwd();
    await expect(readAsOwn(options)).rejects.toMatchObject({ errcode: 26 });

    // Assert
    expect([whileOpen, process.cwd()]).toStrictEqual([before, before]);
  });
});
