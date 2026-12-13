import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { expect } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { dalbo, storeOf } from "./realDalbo.ts";

/**
 * What slice-003a2a's checks see of a store rebuilt by `facts migrate` (cl-rv1's verification of
 * slice-003a2a, V12 to V15, P3), from outside: what `slices` lists, and what's on disk. The design
 * names no file the rebuild writes but a zip (migration.md 1), so the old store is found by its
 * contents, wherever it was moved, never by a name.
 */

/** Each file under a folder, by its path from there: its content's hash and its mode. */
export type Snapshot = ReadonlyMap<string, string>;

const filesUnder = async (folder: string): Promise<readonly string[]> => {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return entries.filter((each) => each.isFile()).map((each) => join(each.parentPath, each.name));
};

/** Every file under `folder`, each as its hash and mode, by its path from `folder`. */
export const snapshotOf = async (folder: string): Promise<Snapshot> => {
  const files = await filesUnder(folder);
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

/** A store's own files, those `facts migrate` is to keep whole: not the lock, which only marks a hold. */
export const storeFilesOf = async (workspace: FilePath): Promise<Snapshot> => {
  const all = await snapshotOf(storeOf(workspace));
  return new Map([...all].filter(([path]) => path !== "dalbo-store.lock"));
};

const holdsWhole = (found: Snapshot, before: Snapshot): boolean =>
  [...before].every(([path, seen]) => found.get(path) === seen);

/**
 * The folder under `workspace`, other than the store's own, that holds every file `before` had,
 * each the same bytes and mode: the old store, moved aside whole (migration.md: "The old store is
 * moved aside, whole"). Null when there's none.
 */
export const asideOf = async (workspace: FilePath, before: Snapshot): Promise<string | null> => {
  const store = storeOf(workspace);
  const entries = await readdir(workspace, { withFileTypes: true, recursive: true });
  const folders = entries
    .filter((each) => each.isDirectory())
    .map((each) => join(each.parentPath, each.name))
    .filter((folder) => folder !== store);
  for (const folder of folders) {
    if (holdsWhole(await snapshotOf(folder), before)) return folder;
  }
  return null;
};

/** The zips under `workspace`: the export the rebuild was made from (migration.md 1). */
export const zipsUnder = async (workspace: FilePath): Promise<readonly string[]> =>
  (await filesUnder(workspace)).filter((file) => file.endsWith(".zip"));

/** The stores `facts migrate` brings up, one a run (slice-003a2c): the pair's two, or the one. */
export const storesOfKind = (kind: "sqlite" | "evolu" | "parity"): readonly string[] =>
  kind === "parity" ? ["sqlite", "evolu"] : [kind];

/** `facts migrate` for each store of `kind`, each run's exit and words held to succeed. */
export const migrateEach = async (
  workspace: FilePath,
  kind: "sqlite" | "evolu" | "parity",
): Promise<void> => {
  for (const store of storesOfKind(kind)) {
    const run = await dalbo(workspace, ["facts", "migrate", "--author", "devalbo"], {
      DALBO_STORE: store,
    });
    expect(run.code, `${store}: ${run.stdout}${run.stderr}`).toBe(0);
  }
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
  kind: "sqlite" | "evolu" | "parity",
  authors: readonly string[],
): Promise<readonly string[]> => {
  const reads = [await listedBy(workspace, "devalbo")];
  for (const store of storesOfKind(kind)) {
    for (const author of authors) reads.push(await listedBy(workspace, author, store));
  }
  return reads;
};
