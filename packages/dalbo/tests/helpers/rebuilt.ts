import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { expect } from "vitest";
import { z } from "zod";
import type { FilePath } from "../../src/adapters/ports.ts";
import { dalbo, type RealRun, storeOf } from "./realDalbo.ts";
import type { Authored } from "./versionOne.ts";

/**
 * What slice-003a2a's checks see of a store rebuilt by `facts migrate` (cl-rv1's verification of
 * slice-003a2a, V12 to V15, V28, V29, P3), from outside: what `slices` lists, and what's on disk. Each
 * old store is found in `backups/` by its contents, never by a name.
 */

/** Each file under a folder, by its path from there: its content's hash and its mode. */
export type Snapshot = ReadonlyMap<string, string>;

const filesUnder = async (folder: string): Promise<readonly string[]> => {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return entries.filter((each) => each.isFile()).map((each) => join(each.parentPath, each.name));
};

/**
 * Every file under `folder`, each as its hash and mode, by its path from `folder`; not the pending
 * file beside the store, which isn't the store's and gains a row at every read (slice-013a, Design 9).
 */
export const snapshotOf = async (folder: string): Promise<Snapshot> => {
  const files = (await filesUnder(folder)).filter((file) => !file.endsWith(".pending.jsonl"));
  const pairs = await Promise.all(
    files.map(async (file): Promise<[string, string]> => {
      const hash = createHash("sha256")
        .update(await readFile(file))
        .digest("hex");
      const mode = ((await stat(file)).mode & 0o777).toString(8);
      return [relative(folder, file), `${hash} ${mode}`];
    }),
  );
  return new Map(pairs);
};

/**
 * A store's own files, those `facts migrate` is to keep whole: not the lock, which only marks a hold,
 * nor its journal, which a run killed holding it leaves and the next open removes (V15's flake,
 * 2026-12-14).
 */
export const storeFilesOf = async (workspace: FilePath): Promise<Snapshot> => {
  const all = await snapshotOf(storeOf(workspace));
  return new Map([...all].filter(([path]) => !path.startsWith("dalbo-store.lock")));
};

export type Kind = "sqlite" | "evolu" | "parity";
export type OneStore = "sqlite" | "evolu";

const CONFIG = "dalbo-store.json";
/** The first run's folder, beside the stores: its review and zips, made again by each first run. */
const MIGRATING = "dalbo-store-migrating";
const STARTS: Readonly<Record<OneStore, string>> = {
  sqlite: "dalbo-db.sqlite",
  evolu: "dalbo-db-evolu/",
};

/** One store's own files, without the config: what a person would lose were they lost. */
export const ownFilesOf = async (workspace: FilePath, store: OneStore): Promise<Snapshot> =>
  new Map([...(await storeFilesOf(workspace))].filter(([path]) => path.startsWith(STARTS[store])));

/** One store's own files and the config as they stand: what its move aside is to keep whole. */
export const asItStands = async (workspace: FilePath, store: OneStore): Promise<Snapshot> => {
  const config = [...(await storeFilesOf(workspace))].filter(([path]) => path === CONFIG);
  return new Map([...(await ownFilesOf(workspace, store)), ...config]);
};

const holdsWhole = (found: Snapshot, before: Snapshot): boolean =>
  [...before].every(([path, seen]) => found.get(path) === seen);

/**
 * The folder in `backups/`, beside the store's, that holds every file `before` had, each the same
 * bytes and mode: one old store, moved aside whole with the config as it stood. Null when there's none.
 */
export const asideOf = async (workspace: FilePath, before: Snapshot): Promise<string | null> => {
  const backups = join(dirname(storeOf(workspace)), "backups");
  const entries = await readdir(backups, { withFileTypes: true }).catch(() => []);
  for (const entry of entries.filter((each) => each.isDirectory())) {
    const folder = join(backups, entry.name);
    if (holdsWhole(await snapshotOf(folder), before)) return folder;
  }
  return null;
};

/** The files of `before` whose bytes are nowhere under `workspace`: none, whenever a run is stopped. */
export const lostFrom = async (
  workspace: FilePath,
  before: Snapshot,
): Promise<readonly string[]> => {
  const held = new Set((await snapshotOf(workspace)).values());
  return [...before].filter(([, seen]) => !held.has(seen)).map(([path]) => path);
};

/**
 * The files of `before` that aren't in the store's folder as they were: none after a first run, which
 * changes no store. What it makes beside them there, its review and its zips, isn't the store's.
 */
export const changedSince = async (
  workspace: FilePath,
  before: Snapshot,
): Promise<readonly string[]> => {
  const now = await storeFilesOf(workspace);
  return [...before]
    .filter(([path, seen]) => !path.startsWith(`${MIGRATING}/`) && now.get(path) !== seen)
    .map(([path]) => path);
};

/** The zips under `workspace`: the export the rebuild was made from (migration.md 1). */
export const zipsUnder = async (workspace: FilePath): Promise<readonly string[]> =>
  (await filesUnder(workspace)).filter((file) => file.endsWith(".zip"));

/** The stores `facts migrate` brings up, one a run (slice-003a2c): the pair's two, or the one. */
export const storesOfKind = (kind: Kind): readonly OneStore[] =>
  kind === "parity" ? ["sqlite", "evolu"] : [kind];

const MIGRATE = ["facts", "migrate", "--author", "devalbo"];

/** The first run: every store in the config, whether or not DALBO_STORE names one. */
export const reviewRun = (workspace: FilePath, store = ""): Promise<RealRun> =>
  dalbo(workspace, MIGRATE, { DALBO_STORE: store });

/** The first run, held to stop at the review table; gives the hash it prints, as `--reviewed` takes it. */
export const reviewHash = async (workspace: FilePath, store = ""): Promise<string> => {
  const run = await reviewRun(workspace, store);
  expect(run.code, run.stdout + run.stderr).toBe(0);
  const [, hash] = /--reviewed ([0-9a-f]+)/u.exec(run.stdout) ?? [];
  if (hash === undefined) throw new Error(`no --reviewed <hash> printed: ${run.stdout}`);
  return hash;
};

/** The second run's arguments, for one store, named by DALBO_STORE. */
export const reviewedArgs = (hash: string): readonly string[] => [...MIGRATE, "--reviewed", hash];

/** The second run: one store rebuilt from the zip `hash` names. */
export const reviewedRun = (workspace: FilePath, store: OneStore, hash: string): Promise<RealRun> =>
  dalbo(workspace, reviewedArgs(hash), { DALBO_STORE: store });

/** The second run for `store`, held to succeed, and to leave the old store aside, whole. */
export const rebuild = async (
  workspace: FilePath,
  store: OneStore,
  hash: string,
): Promise<void> => {
  const before = await asItStands(workspace, store);
  const run = await reviewedRun(workspace, store, hash);
  expect(run.code, `${store}: ${run.stdout}${run.stderr}`).toBe(0);
  expect(await asideOf(workspace, before), `${store}, aside whole`).not.toBeNull();
};

/**
 * Both runs of `facts migrate`: the first changes no store; the second, once a store of `kind`. Gives
 * the hash reviewed.
 */
export const migrateEach = async (workspace: FilePath, kind: Kind): Promise<string> => {
  const before = await storeFilesOf(workspace);
  const hash = await reviewHash(workspace);
  expect(await changedSince(workspace, before)).toEqual([]);
  for (const store of storesOfKind(kind)) await rebuild(workspace, store, hash);
  return hash;
};

/** What `slices` lists, read as `author` through `store` (each author's Evolu reads its own). */
export const listedBy = async (
  workspace: FilePath,
  author: string,
  store = "",
): Promise<string> => {
  const run = await dalbo(workspace, ["slices", "--author", author], { DALBO_STORE: store });
  expect(run.code, run.stdout + run.stderr).toBe(0);
  return run.stdout;
};

/** Each read a person can make of a store of `kind`: the default, and each store as each author. */
export const readsOf = async (
  workspace: FilePath,
  kind: Kind,
  authors: readonly string[],
): Promise<readonly string[]> => {
  const reads = [await listedBy(workspace, "devalbo")];
  for (const store of storesOfKind(kind)) {
    for (const author of authors) reads.push(await listedBy(workspace, author, store));
  }
  return reads;
};

type Field = "state" | "owner" | "note" | "name";
const fieldsSchema = z.looseObject({
  state: z.string().nullish(),
  owner: z.string().nullish(),
  note: z.string().nullish(),
  name: z.string().nullish(),
});

/** The newest of `rows` to give `field` a value: what a slice has now. */
const newest = (rows: readonly Authored[], field: Field): string | null =>
  rows
    .toSorted((a, b) => b.fact.at.localeCompare(a.fact.at))
    .map(({ fact }) => fieldsSchema.parse(fact)[field] ?? null)
    .find((value) => value !== null) ?? null;

/** What `slices` prints of `rows`, worked out here: a line a slice, by its id. */
const linesOf = (rows: readonly Authored[]): string => {
  const ids = [...new Set<string>(rows.map(({ fact }) => fact.slice))].toSorted();
  if (ids.length === 0) return "dalbo: no slices\n";
  return ids
    .map((id) => {
      const its = rows.filter(({ fact }) => fact.slice === id);
      const note = newest(its, "note");
      const said = [
        id,
        newest(its, "state") ?? "-",
        newest(its, "owner") ?? "-",
        newest(its, "name") ?? "(not added)",
        ...(note === null ? [] : [`note: ${note}`]),
      ];
      return `${said.join("  ")}\n`;
    })
    .join("");
};

/**
 * What `readsOf` gives of a store of `kind` holding `rows`, worked out from the rows themselves: the
 * dalbo that rebuilds a version-1 store refuses to read it before, as older, so there's no read of it
 * to compare with. Evolu alone gives its reader's own rows.
 */
export const readsExpected = (
  rows: readonly Authored[],
  kind: Kind,
  authors: readonly string[],
): readonly string[] => {
  const by = (store: Kind, author: string): string =>
    linesOf(store === "evolu" ? rows.filter((row) => row.author === author) : rows);
  return [
    by(kind, "devalbo"),
    ...storesOfKind(kind).flatMap((store) => authors.map((author) => by(store, author))),
  ];
};
