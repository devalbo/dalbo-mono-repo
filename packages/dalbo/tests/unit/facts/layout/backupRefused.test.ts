import {
  commandNameSchema,
  pidSchema,
  repoIdSchema,
  repoSchema,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING, scratchFolder, waitOf } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, makeSqliteStore, openedSqlite, sqliteKeeping } from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { takersOver } from "#src/adapters/node/storeTakers.ts";
import { thisCommand } from "#src/adapters/node/thisCommand.ts";
import { envValueSchema } from "#src/adapters/ports.ts";
import type { BackupOf } from "#src/facts/layout/backup.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";

/** What a backup says when it's refused (slice-062a; cl-vk7's case). */

const OF: BackupOf = {
  repo: repoSchema.parse("dalbo-mono-repo"),
  id: repoIdSchema.parse("0123456789ab"),
  store: "sqlite",
};
const TX = commandNameSchema.parse("sliks tx");

/** A store whose SQLite is being written by cl-rp1's `sliks tx`, which has left its note; and what backs it up. */
const beingWritten = async () => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  const file = sqliteIn(folder);
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  const { naming, asCommand } = thisCommand(
    { pid: pidSchema.parse(22), running: () => Promise.resolve(true) },
    { clanker: envValueSchema.parse("cl-rp1") },
  );
  await asCommand(TX, () => naming.notesIn(folder).had("sqlite", naming.me()));
  const writer = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
  writer.exec("BEGIN IMMEDIATE");
  const timing = { ...NODE_TIMING, naming };
  const kept = sqliteKeeping(DALBO_SQLITE, { lockWait: waitOf(50), timing });
  return { folder, writer, takers: takersOver({ ...MAKING, sqliteIn: kept }, timing) };
};

describe("a backup refused SQLite's lock", () => {
  it("says who has it", async () => {
    // Arrange
    const { folder, writer, takers } = await beingWritten();

    // Act
    const backedUp = takers.backUp(folder, OF, 0);

    // Assert
    await expect(backedUp).rejects.toMatchObject({
      wait: { seen: [{ beside: "sqlite", holder: { clanker: "cl-rp1", command: TX } }] },
    });
    writer.close();
  });
});
