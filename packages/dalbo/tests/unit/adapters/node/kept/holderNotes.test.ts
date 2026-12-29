import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  agentSchema,
  commandNameSchema,
  type HeldLock,
  type Holder,
  holderSchema,
  type Pid,
  pidSchema,
  STORE_FILES,
  storeFolderSchema,
  timestampSchema,
} from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { nodeHolderNotes } from "#src/adapters/node/kept/holderNotes.ts";

/** The notes beside a store folder's locks, as files (slice-033d1, Design 1, 4 and 6). */

const [MINE, OTHERS, GONE] = [pidSchema.parse(11), pidSchema.parse(22), pidSchema.parse(33)];

const holderBy = (process: Pid): Holder => ({
  process,
  clanker: agentSchema.parse("cl-rp1"),
  command: commandNameSchema.parse("sliks tx"),
  since: timestampSchema.parse("2026-12-27T21:00:00.000Z"),
});

const running = (pid: Pid) => Promise.resolve(pid !== GONE);

/** A store's folder, and its notes as my command has them, and as another's does. */
const beside = () => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  return {
    folder,
    mine: nodeHolderNotes({ pid: MINE, running })(folder),
    others: nodeHolderNotes({ pid: OTHERS, running })(folder),
  };
};

const NOTES: readonly (readonly [HeldLock, ShownWords])[] = [
  ["folder", shownWords(`${STORE_FILES.lock}.holder.json`)],
  ["sqlite", shownWords(`${STORE_FILES.sqlite}.holder.json`)],
  ["pages", shownWords(`${STORE_FILES.pagesLock}.holder.json`)],
];

describe("a note beside a lock (slice-033d1)", () => {
  it.each(NOTES)(
    "of %s is %s, says who has it and no more, and goes as it's let go",
    async (lock, name) => {
      // Arrange
      const { folder, others } = beside();

      // Act
      await others.had(lock, holderBy(OTHERS));
      const [files, kept] = [readdirSync(folder), readFileSync(`${folder}/${name}`, "utf8")];
      await others.letGo(lock);

      // Assert
      expect(files).toStrictEqual([name]);
      expect(holderSchema.parse(JSON.parse(kept))).toStrictEqual(holderBy(OTHERS));
      expect(readdirSync(folder)).toStrictEqual([]);
    },
  );

  it.each(NOTES)("of %s is read by one that waits", async (lock) => {
    // Arrange
    const { mine, others } = beside();
    await others.had(lock, holderBy(OTHERS));

    // Act
    const found = await mine.who(lock);

    // Assert
    expect(found).toStrictEqual({ beside: lock, holder: holderBy(OTHERS) });
  });
});

describe("nobody to be named (slice-033d1)", () => {
  it("is so with no note", async () => {
    // Act, Assert
    await expect(beside().mine.who("folder")).resolves.toBeNull();
  });

  it("is so where its process has gone", async () => {
    // Arrange
    const { mine, others } = beside();
    await others.had("folder", holderBy(GONE));

    // Act, Assert
    await expect(mine.who("folder")).resolves.toBeNull();
  });

  it.each(["", "{", `{"process":22}`, "null"])("is so where the note is %o", async (words) => {
    // Arrange
    const { folder, mine } = beside();
    writeFileSync(`${folder}/${STORE_FILES.lock}.holder.json`, words);

    // Act, Assert
    await expect(mine.who("folder")).resolves.toBeNull();
  });

  it("is so where the note can't be read, and none of the three throws", async () => {
    // Arrange
    const { folder, mine } = beside();
    mkdirSync(`${folder}/${STORE_FILES.lock}.holder.json`);

    // Act, Assert
    await expect(mine.had("folder", holderBy(MINE))).resolves.toBeUndefined();
    await expect(mine.who("folder")).resolves.toBeNull();
    await expect(mine.letGo("folder")).resolves.toBeUndefined();
  });

  it("is so where there's no folder to write in, and none of the three throws", async () => {
    // Arrange
    const { folder, mine } = beside();
    rmSync(folder, { recursive: true });

    // Act, Assert
    await expect(mine.had("folder", holderBy(MINE))).resolves.toBeUndefined();
    await expect(mine.who("folder")).resolves.toBeNull();
    await expect(mine.letGo("folder")).resolves.toBeUndefined();
  });
});

describe("one that waits for SQLite's (slice-033d1)", () => {
  it("is given the folder's note, and told so, where SQLite's has none", async () => {
    // Arrange
    const { mine, others } = beside();
    await others.had("folder", holderBy(OTHERS));

    // Act, Assert
    await expect(mine.who("sqlite")).resolves.toStrictEqual({
      beside: "folder",
      holder: holderBy(OTHERS),
    });
  });

  it("is never given its own, though it has the folder's as it waits", async () => {
    // Arrange
    const { mine } = beside();
    await mine.had("folder", holderBy(MINE));

    // Act, Assert
    await expect(mine.who("sqlite")).resolves.toBeNull();
  });

  it("is given SQLite's own before the folder's", async () => {
    // Arrange
    const { mine, others } = beside();
    await mine.had("folder", holderBy(MINE));
    await others.had("sqlite", holderBy(OTHERS));

    // Act, Assert
    await expect(mine.who("sqlite")).resolves.toMatchObject({ beside: "sqlite" });
  });

  it("isn't given the folder's where it waits for the pages'", async () => {
    // Arrange
    const { mine, others } = beside();
    await others.had("folder", holderBy(OTHERS));

    // Act, Assert
    await expect(mine.who("pages")).resolves.toBeNull();
  });
});
