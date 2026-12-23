import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { nodeProcesses } from "../../src/adapters/node.ts";
import { realClock } from "../../src/facts/basics/clock.ts";
import { JUST_BUILT } from "../../src/commands/store/judged.ts";
import { type JudgedStore, judgedStoreOf } from "../../src/facts/layout/version.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";
import { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import { STORE_FILES, type StoreFolder } from "../../src/facts/storeWhere.ts";
import type { FactsTimed } from "../../src/recording/usage/lockTimings.contract.ts";
import { startedIn } from "./helperProcess.ts";
import { NODE_TIMING, UNTOLD } from "./locks/timed.ts";
import { configOf } from "./storeConfigs.ts";

/** A store as `Facts` opens one: judged, and what `Facts` is given (slice-031b: SQLite's files are `sqlite/sqliteFiles.ts`). */

/** An author's Evolu database made by a second process, one slice in it, as an older dalbo made it. */
export const evoluAuthorMade = async (folder: string, author: string): Promise<void> => {
  await (await startedIn(import.meta.dirname, "older/evoluAuthor.ts", [folder, author])).release();
};

/**
 * The author's Evolu database as an older dalbo left it (slice-012c, R8), holding their own old
 * messages, or with `synced`, every author's.
 */
export const evoluOldAuthorMade = async (
  folder: string,
  author: string,
  holds: "old" | "synced" = "old",
): Promise<void> => {
  await (
    await startedIn(import.meta.dirname, "older/evoluAuthor.ts", [folder, author, holds])
  ).release();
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
  return judgedStoreOf(folder, { is: "current" }, configOf("parity"));
};

/** Where a store's words go when a test doesn't look at them: nowhere. */
export const SAID_NOTHING = (): void => undefined;

/** What `factsOver` is given in a test, but for what the test says: hears no signal, says nothing, waits as dalbo does. */
export const factsGiven = (but: Partial<FactsTimed> = {}): FactsTimed => ({
  stopper: { once: () => null },
  said: SAID_NOTHING,
  lockWait: TEN_SECONDS,
  clock: realClock,
  lockTimes: UNTOLD,
  running: nodeProcesses.running,
  syncWaitMs: null,
  ...but,
});

/** A store opened under no hold, by a test that has just made it. */
export const UNHELD = { held: null, stillCurrent: JUST_BUILT } as const;
