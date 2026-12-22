import { JUST_BUILT } from "../../src/commands/store/judged.ts";
import { NODE_TIMING } from "./locks/timed.ts";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Migration } from "../../src/facts/layout/config.ts";
import type { SqliteFile } from "../../src/facts/sqliteStore.ts";
import type { StoreFolder } from "../../src/facts/storeWhere.ts";
import type { JudgedStore } from "../../src/facts/layout/version.ts";
import { judgedStoreOf } from "../../src/facts/layout/version.ts";
import { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
import { configOf } from "./storeConfigs.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";
import type { FactsTimed } from "../../src/recording/usage/lockTimings.contract.ts";
import { UNTOLD } from "./locks/timed.ts";
import { nodeProcesses } from "../../src/adapters/node.ts";
import { nodeClock } from "../../src/adapters/node/lock.ts";

/** A folder of its own for a test, inside one of its own, removed at its file's end (slice-022a, A13). */
export const scratchFolder = (): { readonly folder: string } => {
  const folder = join(tempFolder("dalbo-test-"), "store");
  mkdirSync(folder);
  return { folder };
};

export const sqliteIn = (folder: string): SqliteFile =>
  sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));

/** A SQLite file whose list is `list`, closed cleanly: no `-wal`, no `-shm` left. */
export const storeWithList = (file: SqliteFile, list: readonly Migration[]): void => {
  const db = new DatabaseSync(file);
  db.exec(
    "CREATE TABLE __drizzle_migrations (id INTEGER PRIMARY KEY, hash text NOT NULL, created_at numeric, name text, applied_at TEXT)",
  );
  const insert = db.prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)");
  for (const migration of list) insert.run(migration.name, migration.hash);
  db.close();
};

/** Every file in a folder, by name: its size, its time and its content's hash, to compare. */
export const snapshot = (folder: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const path = join(entry.parentPath, entry.name);
        const at = statSync(path);
        const hash = createHash("sha256").update(readFileSync(path)).digest("hex");
        return [path.slice(folder.length + 1), `${String(at.size)} ${String(at.mtimeMs)} ${hash}`];
      }),
  );

/** A helper process, started and said ready; `release` closes its stdin, `kill` kills it. */
export interface Helper {
  readonly release: () => Promise<void>;
  readonly kill: () => Promise<void>;
}

const started = async (script: string, args: readonly string[]): Promise<Helper> => {
  const child = spawn(process.execPath, [join(import.meta.dirname, script), ...args], {
    stdio: ["pipe", "pipe", "inherit"],
  });
  const exited = new Promise<void>((resolve) => {
    child.once("exit", () => {
      resolve();
    });
  });
  await new Promise<void>((resolve, reject) => {
    child.stdout.once("data", () => {
      resolve();
    });
    child.once("error", reject);
  });
  return {
    release: async () => {
      child.stdin.end();
      await exited;
    },
    kill: async () => {
      child.kill("SIGKILL");
      await exited;
    },
  };
};

const rowsOf = (list: readonly Migration[]): readonly string[] =>
  list.map((m) => `${m.name}=${m.hash}`);

/**
 * A second process holding `file` open in WAL mode, its list written to the `-wal` and not
 * checkpointed, until it's released and has closed.
 */
export const holdingStore = (file: SqliteFile, list: readonly Migration[]): Promise<Helper> =>
  started("holdStore.ts", [file, ...rowsOf(list)]);

/** A second process writing beside `file`'s list without pause, opening and closing it each time. */
export const churningStore = (file: SqliteFile, list: readonly Migration[]): Promise<Helper> =>
  started("churnStore.ts", [file, ...rowsOf(list)]);

/** A second process writing rows to `file`'s table `t` without pause; its counts in `counts`. */
export const writingStore = (file: string, counts: string): Promise<Helper> =>
  started("writeLoop.ts", [file, counts]);

/** An author's Evolu database made by a second process, one slice in it, as an older dalbo made it. */
export const evoluAuthorMade = async (folder: string, author: string): Promise<void> => {
  await (await started("evoluAuthor.ts", [folder, author])).release();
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
  await (await started("evoluAuthor.ts", [folder, author, holds])).release();
};

/** A second process holding the folder's lock until it's released or killed. */
export const lockHolder = (folder: StoreFolder): Promise<Helper> =>
  started("locks/holdLock.ts", [folder]);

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
  clock: nodeClock,
  lockTimes: UNTOLD,
  running: nodeProcesses.running,
  syncWaitMs: null,
  ...but,
});

/** A store opened under no hold, by a test that has just made it. */
export const UNHELD = { held: null, stillCurrent: JUST_BUILT } as const;
