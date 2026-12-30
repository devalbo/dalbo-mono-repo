import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { type Agent, TEN_SECONDS, STORE_FILES, type StoreFolder } from "dalbo-facts";
import { type JudgedStore, judgedStoreOf } from "#src/facts/layout/version.ts";
import { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";
import type { EvoluFolder } from "dalbo-store-evolu";
import { startedIn, NODE_TIMING } from "dalbo-facts/shared-test";
import { configOf, THIS_REPO, newest } from "./storeConfigs.ts";

/** A store as `Facts` opens one: judged (slice-031b: SQLite's files are `dalbo-store-sqlite/shared-test`'s). */

/** An author's Evolu database made by a second process, one slice in it, as an older dalbo made it. */
export const evoluAuthorMade = async (folder: EvoluFolder, author: Agent): Promise<void> => {
  const started = await startedIn(import.meta.dirname, "older/evoluAuthor.ts", [folder, author]);
  await started.release();
};

/**
 * The author's Evolu database as an older dalbo left it (slice-012c, R8), holding their own old
 * messages, or with `synced`, every author's.
 */
export const evoluOldAuthorMade = async (
  folder: EvoluFolder,
  author: Agent,
  holds: "old" | "synced",
): Promise<void> => {
  const started = await startedIn(import.meta.dirname, "older/evoluAuthor.ts", [
    folder,
    author,
    holds,
  ]);
  await started.release();
};

/**
 * A folder as a judged store, for tests of the stores themselves, below the judging: the folder
 * made, as `init` would make it. Commands get theirs only by being judged.
 */
export const judgedAt = async (folder: StoreFolder): Promise<JudgedStore> => {
  await mkdir(folder, { recursive: true });
  makeSqliteStore(
    DALBO_SQLITE,
    sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)),
    TEN_SECONDS,
    NODE_TIMING,
  );
  return judgedStoreOf(folder, { is: "current" }, configOf("parity", THIS_REPO, newest));
};
