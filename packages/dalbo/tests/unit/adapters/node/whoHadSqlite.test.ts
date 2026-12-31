import { readdirSync } from "node:fs";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  commandNameSchema,
  heldBy,
  type Pid,
  pidSchema,
  StoreLocked,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING, scratchFolder, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, makeSqliteStore, openedSqlite, openSqliteStore } from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { envValueSchema } from "#src/adapters/ports.ts";
import { thisCommand } from "#src/adapters/node/thisCommand.ts";

/** Two locks, and up to three dalbos, on a real SQLite store and its notes (slice-033d1; cl-rp1/764 and 767). */

const [RP1, ME] = [pidSchema.parse(22), pidSchema.parse(11)];
const NO_NOTE = "a dalbo that left no note";

/** A store made, and two dalbos on it: cl-rp1's `sliks tx`, and mine. */
const twoDalbos = () => {
  const { folder } = scratchFolder();
  const file = sqliteIn(folder);
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  const dalbo = (pid: Pid, clanker: "cl-rp1" | "cl-vk7") => {
    const { naming, asCommand } = thisCommand(
      { pid, running: () => Promise.resolve(true) },
      { clanker: envValueSchema.parse(clanker) },
    );
    return {
      notes: naming.notesIn(storeFolderSchema.parse(folder)),
      open: () =>
        openSqliteStore(DALBO_SQLITE, file, null, waitOf(500), { ...NODE_TIMING, naming }),
      me: naming.me,
      as: <R>(run: () => Promise<R>) => asCommand(commandNameSchema.parse("sliks tx"), run),
    };
  };
  return { folder, file, rp1: dalbo(RP1, "cl-rp1"), mine: dalbo(ME, "cl-vk7") };
};
type Dalbo = ReturnType<typeof twoDalbos>["mine"];

/** Who my write says had the store, refused it. */
const toldWho = async ({ open, as }: Dalbo): Promise<ShownWords> => {
  await using store = open();
  try {
    await as(() => store.write([sliceAddedFact({})]));
  } catch (error) {
    if (error instanceof StoreLocked) return heldBy(error.wait);
    throw error;
  }
  return shownWords("not refused");
};

/** The notes there are in a store's folder. */
const notesIn = (folder: Parameters<typeof readdirSync>[0]) =>
  readdirSync(folder, "utf8").filter((name) => name.endsWith(".holder.json"));

describe("who had SQLite's lock (slice-033d1)", () => {
  it("is the one that has it alone, for all of the wait, by its own note", async () => {
    // Arrange
    const { mine, rp1 } = twoDalbos();
    await using theirs = rp1.open();

    // Act
    const said = await rp1.as(() => theirs.exclusive(() => toldWho(mine)));

    // Assert
    expect(said).toBe("cl-rp1's `sliks tx`, for all of it");
  });

  it("is one with no note, though I have the folder's lock myself", async () => {
    // Arrange
    const { file, mine } = twoDalbos();
    using older = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
    older.exec("BEGIN IMMEDIATE");
    await mine.as(() => mine.notes.had("folder", mine.me()));

    // Act, Assert
    await expect(toldWho(mine)).resolves.toBe(NO_NOTE);
  });

  it("isn't said for certain to be one that has the folder's, who may only be waiting too", async () => {
    // Arrange
    const { file, mine, rp1 } = twoDalbos();
    using older = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
    older.exec("BEGIN IMMEDIATE");
    await rp1.as(() => rp1.notes.had("folder", rp1.me()));

    // Act, Assert
    await expect(toldWho(mine)).resolves.toBe(
      `cl-rp1's \`sliks tx\`, by the folder's lock, or ${NO_NOTE}`,
    );
  });
});

describe("the notes of a write to SQLite (slice-033d1; cl-rv1/793#2)", () => {
  it("are SQLite's, as it's held alone, and none after", async () => {
    // Arrange
    const { folder, mine } = twoDalbos();
    await using store = mine.open();

    // Act
    const during = await mine.as(() => store.exclusive(() => Promise.resolve(notesIn(folder))));

    // Assert
    expect(during).toStrictEqual(["dalbo-db.sqlite.holder.json"]);
    expect(notesIn(folder)).toStrictEqual([]);
  });

  it("are the folder's alone, where that's held round it", async () => {
    // Arrange
    const { folder, mine } = twoDalbos();
    await using store = mine.open();

    // Act
    const during = await mine.as(async () => {
      await mine.notes.had("folder", mine.me());
      return store.exclusive(() => Promise.resolve(notesIn(folder)));
    });

    // Assert
    expect(during).toStrictEqual(["dalbo-store.lock.holder.json"]);
  });
});
