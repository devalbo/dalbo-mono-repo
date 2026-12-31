import {
  AGENT_A,
  AGENT_B,
  freshFolder,
  relayRunning,
  running,
} from "#tests/helpers/evoluFolder.ts";
import { type Agent, type RelayAddress, realClock } from "dalbo-facts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import type { EvoluFolder } from "#src/node/files.ts";
import { NO_RELAY, kindsContract, sliceAddedFact } from "dalbo-facts/shared-test";
import { chmod, mkdir, readdir, stat } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { join } from "node:path";

/** What an Evolu store keeps, and how it syncs, with a relay of the test's own running. */

kindsContract("evolu", async () => {
  const folder = freshFolder();
  const relay = await relayRunning();
  return (author, lists) =>
    openEvoluStore({ ...DALBO_EVOLU, lists }, { folder, author, relay, clock: realClock, running });
});

const opened = (folder: EvoluFolder, author: Agent, relay: RelayAddress) =>
  openEvoluStore(DALBO_EVOLU, { folder, author, relay, clock: realClock, running });

/** A store opened in `folder` by agent-a, a relay answering, and closed. */
const openedOnce = async (folder: EvoluFolder) => {
  const relay = await relayRunning();
  const store = await opened(folder, AGENT_A, relay);
  await store[Symbol.asyncDispose]();
};

describe("the evolu store's folder", () => {
  it("keeps each author's secret readable by this user only", async () => {
    // Arrange
    const folder = freshFolder();

    // Act
    await openedOnce(folder);
    const own = await stat(join(folder, "authors", "agent-a.secret"));
    const group = await stat(join(folder, "group.secret"));

    // Assert
    expect(own.mode & 0o777).toBe(0o600);
    expect(group.mode & 0o777).toBe(0o600);
  });

  it("names each author's database after dalbo's", async () => {
    // Arrange
    const folder = freshFolder();

    // Act
    await openedOnce(folder);
    // Evolu adds the author's owner id to the name.
    const files = await readdir(folder);

    // Assert
    expect(files.filter((name) => name.endsWith(".db"))).toStrictEqual([
      expect.stringMatching(/^dalbo-db-agent-a-[\w-]{22}\.db$/u),
    ]);
  });

  it("fails when it can't keep a secret", async () => {
    // Arrange
    const folder = freshFolder();
    await mkdir(join(folder, "authors"), { recursive: true });
    await chmod(join(folder, "authors"), 0o500);
    const relay = await relayRunning();

    // Act, Assert
    await expect(opened(folder, AGENT_A, relay)).rejects.toThrow(/EACCES/u);
    await chmod(join(folder, "authors"), 0o700);
  });
});

describe("the evolu store's every row of an id", () => {
  it("is the one row an author's own database has of it", async () => {
    // Arrange
    await using store = await opened(freshFolder(), AGENT_A, NO_RELAY);
    await store.write([sliceAddedFact({})]);
    const ids = await store.idsOf("sliceAdded");

    // Act
    const every = await store.everyRowOf("sliceAdded", ids);

    // Assert
    const listed = await store.list("sliceAdded");
    expect(every).toStrictEqual(listed);
    expect(every).toHaveLength(1);
  });
});

describe("the evolu store's exclusive, alone", () => {
  it("runs the body and gives what it gives: the wait for others is the folder's lock, put round it", async () => {
    // Arrange
    const relay = await relayRunning();
    await using store = await opened(freshFolder(), AGENT_A, relay);

    // Act, Assert
    await expect(store.exclusive(() => Promise.resolve("done"))).resolves.toBe("done");
  });
});

describe("the evolu store's syncing", () => {
  it("writes without a relay, and the facts sync once one answers", async () => {
    // Arrange
    const folder = freshFolder();
    const relay = await relayRunning();
    const offline = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_A,
      relay: NO_RELAY,
      clock: realClock,
      running,
      syncWaitMs: 200,
    });

    // Act, Assert
    await expect(offline.write([sliceAddedFact({})])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await offline[Symbol.asyncDispose]();

    // Act
    const online = await opened(folder, AGENT_A, relay);
    await online[Symbol.asyncDispose]();
    const other = await opened(folder, AGENT_B, relay);

    // Assert
    await expect(other.list("sliceAdded")).resolves.toHaveLength(1);
    await other[Symbol.asyncDispose]();
  });

  it("goes back to the folder it was opened from", async () => {
    // Arrange
    const before = process.cwd();

    // Act
    await openedOnce(freshFolder());

    // Assert
    expect(process.cwd()).toBe(before);
  });
});
