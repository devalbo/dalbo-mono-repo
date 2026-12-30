import { chmodSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NO_RELAY, sliceAddedFact, steppedClock, waitOf } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluAuthorsIn, type EvoluFolder, evoluKeeping } from "dalbo-store-evolu";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { evoluCopied } from "#src/node/evoluCopied.ts";
import { beingWritten } from "#tests/helpers/beingWritten.ts";
import { AGENT_A, AGENT_B, freshFolder, running } from "#tests/helpers/evoluFolder.ts";

/** Evolu's store copied, each database as of one moment (slice-062b, Design 8). */

const keptIn = evoluKeeping(DALBO_EVOLU, {
  relay: NO_RELAY,
  clock: steppedClock(0),
  running,
  lockWait: TEN_SECONDS,
});
const storeFolder = () => storeFolderSchema.parse(tempFolder("dalbo-copied-"));
const modeOf = (file: FilePath) => statSync(file).mode & 0o777;
const inFolder = (folder: EvoluFolder, name: typeof DATABASE_A | typeof DATABASE_B) =>
  filePathSchema.parse(join(folder, name));

/** A database's name, whoever's. */
const DATABASE_A = "dalbo-db-agent-a-aaaaaaaaaaaaaaaaaaaaaa.db";
const DATABASE_B = "dalbo-db-agent-b-bbbbbbbbbbbbbbbbbbbbbb.db";

/** A folder with one author's secret and what stands for their database, its bytes known. */
const oneDatabase = () => {
  const folder = freshFolder();
  mkdirSync(join(folder, "authors"), { recursive: true });
  writeFileSync(join(folder, "authors", "agent-a.secret"), "s");
  writeFileSync(join(folder, DATABASE_A), "first");
  return { folder, into: freshFolder() };
};

/** A clock that runs `then` as it comes to `at` ms. */
const steppedOnce = (at: 30, then: () => void) => {
  const clock: ReturnType<typeof steppedClock> = steppedClock(0, () => {
    if (clock.now() === at) then();
  });
  return clock;
};

const written = async (folder: StoreFolder) => {
  for (const author of [AGENT_A, AGENT_B]) {
    await using store = await keptIn(folder).opened(author);
    await store.write([sliceAddedFact({})]);
  }
};

describe("a store of Evolu's copied", () => {
  it(
    "opens with every author's rows, from the copy alone",
    { tags: ["test-id:U-EVOLU-COPIED-01", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const [folder, to] = [storeFolder(), storeFolder()];
      await written(folder);

      // Act
      await keptIn(folder).copiedTo(to);

      // Assert
      await using every = await keptIn(to).everyRow();
      const rows = await every.list("sliceAdded");
      const authors = new Set(rows.map(({ author }) => author));
      expect(authors).toStrictEqual(new Set([AGENT_A, AGENT_B]));
    },
  );

  it("is nothing where there's no store", { tags: ["test-id:U-EVOLU-COPIED-02"] }, async () => {
    // Arrange
    const [folder, to] = [storeFolder(), storeFolder()];

    // Act
    await keptIn(folder).copiedTo(to);

    // Assert
    expect(existsSync(join(to, STORE_FILES.evolu))).toBe(false);
  });
});

describe("a store of Evolu's copied, its files", () => {
  it(
    "is as readable as it was, each file and the folder",
    { tags: ["test-id:U-EVOLU-COPIED-03", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const { folder, into } = oneDatabase();
      chmodSync(folder, 0o700);
      chmodSync(join(folder, DATABASE_A), 0o600);
      const by = { clock: steppedClock(0), running, lockWait: TEN_SECONDS };

      // Act
      await evoluCopied(folder, into, by);

      // Assert
      expect(modeOf(filePathSchema.parse(into))).toBe(0o700);
      expect(modeOf(inFolder(into, DATABASE_A))).toBe(0o600);
    },
  );

  it(
    "has what SQLite keeps beside a database with it, and not what's being made",
    { tags: ["test-id:U-EVOLU-COPIED-04", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const { folder, into } = oneDatabase();
      const beside = ["-journal", "-wal", "-shm"].map((end) => `${DATABASE_A}${end}`);
      for (const name of beside) writeFileSync(join(folder, name), name);
      mkdirSync(join(folder, "making-agent-b-42-a1"));
      const by = { clock: steppedClock(0), running, lockWait: TEN_SECONDS };

      // Act
      await evoluCopied(folder, into, by);

      // Assert
      const names = readdirSync(into).toSorted();
      expect(names).toStrictEqual(["authors", DATABASE_A, ...beside].toSorted());
    },
  );
});

describe("a store of Evolu's with a database that can't be read", () => {
  it(
    "is refused as the computer says it, and never copied without it",
    { tags: ["test-id:U-EVOLU-COPIED-05"] },
    async () => {
      // Arrange
      const { folder, into } = oneDatabase();
      chmodSync(join(folder, DATABASE_A), 0o000);
      const by = { clock: steppedClock(0), running, lockWait: TEN_SECONDS };

      // Act
      const copying = evoluCopied(folder, into, by);

      // Assert
      await expect(copying).rejects.toMatchObject({ code: "EACCES" });
    },
  );
});

describe("a store of Evolu's copied as others write", () => {
  it(
    "is refused where a database never holds still, naming whose, their database not copied",
    { tags: ["test-id:U-EVOLU-COPIED-06", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const { folder, into } = oneDatabase();
      beingWritten(inFolder(folder, DATABASE_A));
      const by = { clock: steppedClock(0), running, lockWait: waitOf(50) };

      // Act
      const copying = evoluCopied(folder, into, by);

      // Assert
      await expect(copying).rejects.toMatchObject({
        name: "StoreNeverStillError",
        store: "evolu",
        of: AGENT_A,
        waitMs: 50,
      });
      expect(readdirSync(into)).toStrictEqual([]);
    },
  );
});

describe("a store of Evolu's copied as another author's is made", () => {
  it(
    "has every database of one moment, and the secret of each, where another's is made meanwhile",
    { tags: ["test-id:U-EVOLU-COPIED-07", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const { folder, into } = oneDatabase();
      const letBe = beingWritten(inFolder(folder, DATABASE_A));
      const clock = steppedClock(0, () => {
        letBe();
        writeFileSync(join(folder, "authors", "agent-b.secret"), "s");
        writeFileSync(join(folder, DATABASE_B), "another's");
      });

      // Act
      await evoluCopied(folder, into, { clock, running, lockWait: TEN_SECONDS });

      // Assert
      const authors = await evoluAuthorsIn(into);
      expect(authors).toStrictEqual([AGENT_A]);
      expect(readdirSync(join(into, "authors")).toSorted()).toStrictEqual([
        "agent-a.secret",
        "agent-b.secret",
      ]);
      expect(statSync(join(into, DATABASE_A)).size).toBe(statSync(join(folder, DATABASE_A)).size);
    },
  );
});

describe("a store of Evolu's with more than one database", () => {
  it(
    "waits once for all of them: what one author's took is gone from the next one's",
    { tags: ["test-id:U-EVOLU-COPIED-08"] },
    async () => {
      // Arrange: the first held still after 30 of the 50 ms, the second never
      const { folder, into } = oneDatabase();
      writeFileSync(join(folder, DATABASE_B), "another's");
      const letBe = beingWritten(inFolder(folder, DATABASE_A));
      const clock = steppedOnce(30, () => {
        letBe();
        beingWritten(inFolder(folder, DATABASE_B));
      });

      // Act
      const copying = evoluCopied(folder, into, { clock, running, lockWait: waitOf(50) });

      // Assert
      await expect(copying).rejects.toMatchObject({ of: AGENT_B });
      expect(clock.now()).toBe(50);
    },
  );
});
