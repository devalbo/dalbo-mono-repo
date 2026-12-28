import { existsSync } from "node:fs";
import { chmod, cp, mkdir, readdir, readFile, rename, stat } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import {
  type Clock,
  type FilePath,
  filePathSchema,
  type LockTiming,
  type LockWait,
  type Repo,
  type RepoId,
  type StoreFile,
  type StoreFolder,
  STORE_FILES,
  type DatabaseStore,
} from "dalbo-facts";
import { MAKING } from "dalbo-store-evolu";
import {
  holdingSqlite,
  lockedWhenBusy,
  openedSqlite,
  type SqliteFile,
  sqliteFileSchema,
} from "dalbo-store-sqlite";
import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Migration } from "dalbo-store-interface";
import { readConfig } from "./configRead.ts";

/** A backup's folder, under `backups/` beside the stores' folders (slice-003a2c, choice 8). */
export const backupPathSchema = defaultBranded("BackupPath", z.string().min(1)).schema();
export type BackupPath = Inferred<typeof backupPathSchema>;

/** A backup's folder's name: whose, of which store, and when. */
const backupNameSchema = defaultBranded("BackupName", z.string().min(1)).schema();
type BackupName = Inferred<typeof backupNameSchema>;

/** What a backup's name starts with, before its time. */
const backupPrefixSchema = defaultBranded("BackupPrefix", z.string().min(1)).schema();
type BackupPrefix = Inferred<typeof backupPrefixSchema>;

/** The end of a backup's name, its time, UTC, to the second: `2026-12-13T05-30-12Z`; as it is, in one a person renamed. */
export const backupTimeSchema = defaultBranded("BackupTime", z.string().min(1)).schema();
export type BackupTime = Inferred<typeof backupTimeSchema>;

const backupBytesSchema = counted("the bytes a backup takes", z.number().int().nonnegative());
type BackupBytes = Inferred<typeof backupBytesSchema>;

type Now = ReturnType<Clock["now"]>;

/** Whose backups, of which store: found by the repo's id where it has one, else by its name. */
export interface BackupOf {
  readonly repo: Repo;
  readonly id: RepoId | null;
  readonly store: DatabaseStore;
}

/**
 * A whole backup: where, when (from its name), how big, and the store's version in the config
 * copied with it, the version it was at; null where that config has none.
 */
export interface Backup {
  readonly path: BackupPath;
  readonly time: BackupTime;
  readonly bytes: BackupBytes;
  readonly version: Migration | null;
}

/** A store's backups: whole ones oldest first, and any left partway, to delete. */
export interface Backups {
  /** Where they are: `backups/` beside the store's folder. */
  readonly at: BackupPath;
  readonly whole: readonly Backup[];
  readonly partial: readonly BackupPath[];
}

const PARTIAL = "-partial";

/** Where a store folder's backups are: `backups/` beside it. */
export const backupsBeside = (folder: StoreFolder): BackupPath =>
  backupPathSchema.parse(join(dirname(folder), "backups"));

const timeOf = (ms: Now): BackupTime =>
  backupTimeSchema.parse(
    new Date(ms)
      .toISOString()
      .replace(/\.\d+Z$/u, "Z")
      .replaceAll(":", "-"),
  );

const prefixOf = ({ repo, id, store }: BackupOf): BackupPrefix =>
  backupPrefixSchema.parse(`${repo.replaceAll("/", "-")}-${id === null ? "" : `${id}-`}${store}-`);

const isOf = (of: BackupOf, name: BackupName): boolean =>
  of.id === null ? name.startsWith(prefixOf(of)) : name.includes(`-${of.id}-${of.store}-`);

const bytesIn = async (path: FilePath): Promise<BackupBytes> => {
  const at = await stat(path);
  if (!at.isDirectory()) return at.size;
  const sizes = await Promise.all(
    (await readdir(path)).map((name) => bytesIn(filePathSchema.parse(join(path, name)))),
  );
  return backupBytesSchema.parse(sizes.reduce((sum, size) => sum + size, 0));
};

/** The version of `store` in the config a backup at `path` holds; null with none, or none read. */
const versionIn = async (path: BackupPath, store: BackupOf["store"]): Promise<Migration | null> => {
  const file = join(path, STORE_FILES.config);
  const read = readConfig(existsSync(file) ? await readFile(file, "utf8") : null);
  if (read.is !== "read") return null;
  return (
    read.config.stores.flatMap((entry) => (entry.type === store ? [entry.version] : [])).at(0) ??
    null
  );
};

/** This repo's backups of one store (choice 8): `-partial` ones apart, never counted. */
export const backupsOf = async (folder: StoreFolder, of: BackupOf): Promise<Backups> => {
  const at = backupsBeside(folder);
  const names = existsSync(at)
    ? (await readdir(at))
        .map((name) => backupNameSchema.parse(name))
        .filter((name) => isOf(of, name))
    : [];
  const whole = names.filter((name) => !name.endsWith(PARTIAL)).toSorted();
  return {
    at,
    whole: await Promise.all(
      whole.map(async (name) => {
        const path = backupPathSchema.parse(join(at, name));
        return {
          path,
          time: backupTimeSchema.parse(name.slice(-"2026-12-13T05-30-12Z".length)),
          bytes: await bytesIn(filePathSchema.parse(path)),
          version: await versionIn(path, of.store),
        };
      }),
    ),
    partial: names
      .filter((name) => name.endsWith(PARTIAL))
      .map((name) => backupPathSchema.parse(join(at, name))),
  };
};

/**
 * SQLite's file copied through SQLite, `VACUUM INTO` on a second connection while the first holds
 * `BEGIN IMMEDIATE` for the whole copy, so another process's write is refused until it's whole
 * (cl-rv1's F1); then given the file's permissions, which `VACUUM INTO` doesn't keep.
 */
const sqliteCopied = async (
  file: SqliteFile,
  into: FilePath,
  lockWait: LockWait,
  timing: LockTiming,
): Promise<void> => {
  const waitMs = lockWait.ms();
  const copied = () => {
    using copier = openedSqlite(file, { waitMs, readOnly: true });
    lockedWhenBusy(file, waitMs, timing, () => {
      copier.exec(`VACUUM INTO '${into.replaceAll("'", "''")}'`);
    });
  };
  holdingSqlite(file, waitMs, copied, timing);
  await chmod(into, (await stat(file)).mode);
};

/** The first name free from `now` on, a second at a time. */
const freeName = (at: BackupPath, prefix: BackupPrefix, now: Now): BackupName => {
  let ms = now;
  while (
    existsSync(join(at, `${prefix}${timeOf(ms)}`)) ||
    existsSync(join(at, `${prefix}${timeOf(ms)}${PARTIAL}`))
  ) {
    ms += 1000;
  }
  return backupNameSchema.parse(`${prefix}${timeOf(ms)}`);
};

/**
 * Where an old store goes when it's rebuilt (slice-003a2a, implementation 5): a backup's name,
 * free from `now` on, among the others, not yet made.
 */
export const asideFor = (folder: StoreFolder, of: BackupOf, now: Now): BackupPath => {
  const at = backupsBeside(folder);
  return backupPathSchema.parse(join(at, freeName(at, prefixOf(of), now)));
};

/**
 * One store backed up (choice 8): its files, permissions kept, and `dalbo-store.json`; Evolu's with
 * the relay's folder. Made under its name with `-partial` on the end, and renamed once whole.
 */
export const backUp = async (
  folder: StoreFolder,
  of: BackupOf,
  now: Now,
  lockWait: LockWait,
  timing: LockTiming,
): Promise<BackupPath> => {
  const at = backupsBeside(folder);
  await mkdir(at, { recursive: true });
  const name = freeName(at, prefixOf(of), now);
  const partial = join(at, `${name}${PARTIAL}`);
  await mkdir(partial);
  const copy = (file: StoreFile) =>
    existsSync(join(folder, file))
      ? cp(join(folder, file), join(partial, file), {
          recursive: true,
          preserveTimestamps: true,
          // a database another command is making now, which may go as it's copied (slice-033, C9):
          // directly in the Evolu store's folder alone, as an author may be named `making-x`
          filter: (from) =>
            dirname(from) !== join(folder, STORE_FILES.evolu) || !basename(from).startsWith(MAKING),
        })
      : Promise.resolve();
  await copy(STORE_FILES.config);
  if (of.store === "sqlite") {
    const file = sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite));
    const into = filePathSchema.parse(join(partial, STORE_FILES.sqlite));
    await sqliteCopied(file, into, lockWait, timing);
  } else {
    await copy(STORE_FILES.evolu);
    await copy(STORE_FILES.relay);
  }
  await rename(partial, join(at, name));
  return backupPathSchema.parse(join(at, name));
};
