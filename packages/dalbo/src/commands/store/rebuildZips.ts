import type { Migration } from "../../facts/layout/config.ts";
import { MANIFEST, manifestFileOf } from "../../facts/export/manifest.ts";
import { type ZipFile, filesOf, zipOf } from "../../facts/export/zip.ts";
import type { AnyKept, OldRows } from "../../facts/migrating/classify.ts";
import { oldFilesOf } from "../../facts/migrating/oldFiles.ts";
import { FACTS, parseStored } from "../../facts/schema.ts";
import { kindFiles, type Listing } from "./export.ts";

/**
 * The rebuild's two zips (slice-003a2a, implementation 5): `old.zip`, a version-1 store's rows as it
 * holds them, and `new.zip`, the classifier's rows as `facts export` writes a store holding them,
 * so the store built from it is checked against it byte for byte. Each with its manifest.
 */

/** The repo a zip's manifest names: its id null under `TEST_DALBO_STORE_DIR`. */
export interface ZipRepo {
  readonly id: string | null;
  readonly name: string;
}

/** A version-1 store's rows as one zip, at version 1's last migration. */
export const oldZipOf = async (
  old: OldRows,
  repo: ZipRepo,
  version: Migration | undefined,
): Promise<Uint8Array> => {
  const files = oldFilesOf(old);
  return zipOf([...files, await manifestFileOf(files, repo, version)]);
};

/** The classifier's rows, listed as a store lists what it keeps: each kind's, with its id and author. */
const listingOver = (rows: readonly AnyKept[]): Listing => ({
  list: (type) =>
    Promise.resolve(
      rows
        .filter(({ fact }) => fact.type === type)
        .map(({ id, author, fact }) =>
          parseStored(FACTS[type], {
            ...Object.fromEntries(Object.entries(fact).filter(([name]) => name !== "type")),
            id,
            author,
          }),
        ),
    ),
});

/** The classifier's rows as one zip, as `facts export` would write a store holding them. */
export const newZipOf = async (
  rows: readonly AnyKept[],
  repo: ZipRepo,
  version: Migration | undefined,
): Promise<Uint8Array> => {
  const files = await kindFiles(listingOver(rows));
  return zipOf([...files, await manifestFileOf(files, repo, version)]);
};

/** A CSV record, as `csvOf` writes one: cells, any quoted ones holding line ends, then `\r\n`. */
const RECORD = /(?:"(?:[^"]|"")*"|[^"\r\n])*\r\n/gu;

/** Each row of each file but the manifest, as its file's name and its text: one row, one entry. */
const rowsIn = (files: readonly ZipFile[]): ReadonlySet<string> =>
  new Set(
    files
      .filter(({ name }) => name !== MANIFEST)
      .flatMap(({ name, bytes }) =>
        (new TextDecoder().decode(bytes).match(RECORD) ?? [])
          .slice(1)
          .map((record) => `${name} ${record}`),
      ),
  );

/** The rows each of two sets of files holds and the other doesn't, counted. */
export interface Differing {
  readonly onlyFirst: number;
  readonly onlySecond: number;
}

/** How many rows each of two sets of files holds that the other doesn't. */
export const differingOf = (first: readonly ZipFile[], second: readonly ZipFile[]): Differing => {
  const [a, b] = [rowsIn(first), rowsIn(second)];
  return {
    onlyFirst: [...a].filter((row) => !b.has(row)).length,
    onlySecond: [...b].filter((row) => !a.has(row)).length,
  };
};

/** A zip this dalbo wrote, its files; none when it isn't one. */
export const zipFilesOf = (zip: Uint8Array): readonly ZipFile[] => {
  const read = filesOf(zip);
  return read.is === "read" ? read.files : [];
};

/** Whether two zips are the same, byte for byte. */
export const sameBytes = (a: Uint8Array, b: Uint8Array): boolean =>
  a.length === b.length && a.every((byte, at) => byte === b[at]);
