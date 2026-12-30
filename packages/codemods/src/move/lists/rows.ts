import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Inferred } from "dalbo-brands";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { Among } from "#src/move/among.ts";
import { movedBy } from "#src/move/plan/moved.ts";
import { rowMovedSchema } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { isUnder } from "#src/workspace/project.ts";

/** The approved lists' rows that go with what's moved, at the same count (slice-064b, Design 8). */

export type RowMoved = Inferred<typeof rowMovedSchema>;

/** A row that's kept by file, or by folder. Any other of a list's is let be. */
const rowSchema = z.object({
  file: repoPathSchema.optional(),
  folder: repoPathSchema.optional(),
  most: rowMovedSchema.shape.most.optional(),
});
type Row = Inferred<typeof rowSchema>;
const rowsSchema = z.array(rowSchema);
const keptSchema = z.object({ rows: rowsSchema.default([]), forGood: rowsSchema.default([]) });

/** Either kind of list: rows alone, or those with the ones for good beside them. */
const listSchema = z.union([
  rowsSchema.transform((rows) => ({ rows, forGood: rows.slice(0, 0) })),
  keptSchema,
]);

const rowsIn = (text: Text): readonly Row[] => {
  const { rows, forGood } = listSchema.parse(JSON.parse(text));
  return [...rows, ...forGood];
};

/** What a row's kept by, as it's written: the rest of the list's text is let be. */
const KEPT_BY = /(?<key>"(?:file|folder)":\s*)(?<path>"[^"]*")/gu;

/** Where a folder goes that's moved whole to a place where there was none; null for any other. */
const folderTo = (folder: RepoPath, { moves, moved, files }: Among): RepoPath | null => {
  const to = movedBy(moves, [folder]).get(folder);
  if (to === undefined || files.some((file) => isUnder(file, to))) return null;
  const inIt = files.filter((file) => isUnder(file, folder));
  return inIt.every((file) => moved.get(file) === `${to}${file.slice(folder.length)}`) ? to : null;
};

/** Where a row's file or folder goes: null where it stays. */
const goesTo = ({ file, folder }: Row, among: Among): RepoPath | null => {
  if (file !== undefined) return among.moved.get(file) ?? null;
  return folder === undefined ? null : folderTo(folder, among);
};

/** A list, and each row of it that has a new path. */
export interface ListMoved {
  readonly list: RepoPath;
  readonly text: Text;
  readonly rows: readonly RowMoved[];
}

const listMoved = (list: RepoPath, among: Among): ListMoved => {
  const text = readFileSync(join(among.root, list), "utf8");
  const rows = rowsIn(text).flatMap((row) => {
    const from = row.file ?? row.folder;
    const to = goesTo(row, among);
    return from === undefined || to === null
      ? []
      : [{ list, file: from, to, most: row.most ?? null }];
  });
  const goes = new Map(rows.map(({ file, to }) => [JSON.stringify(file), JSON.stringify(to)]));
  const now = text.replaceAll(
    KEPT_BY,
    (_whole, key: Text, path: Text) => `${key}${goes.get(path) ?? path}`,
  );
  return { list, text: now, rows };
};

export const listsMoved = (among: Among): readonly ListMoved[] =>
  among.files
    .filter((file) => /^[^/]+\.approved\.json$/u.test(file))
    .map((list) => listMoved(list, among))
    .filter(({ rows }) => rows.length > 0);
