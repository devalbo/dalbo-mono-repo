import { defaultBranded, type Inferred } from "dalbo-brands";
import {
  canonicalJson,
  type FactId,
  factIdSchema,
  fileTextSchema,
  JSON_STORE_FILES,
} from "dalbo-facts";
import { z } from "zod";
import { type FileOps, type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import type { OldRowsRewriter } from "#src/given.ts";
import type { JsonFiles } from "#src/jsonFiles.ts";

/**
 * What a write leaves to be put on pages, once the store's lock has been let go (slice-033c, Design 13a): a file of its
 * own in `store/pages-to-write/`, its rows' ids, and no page's name, since finding those takes 0.1 to 0.3 s.
 */

/** `every` is a migration's that rewrites rows, which may have new ids after it; and what a file that can't be read is taken as. */
export const leftToPageSchema = z.strictObject({
  rows: z.union([z.array(factIdSchema).min(1), z.literal("every")]),
});
export type LeftToPage = Inferred<typeof leftToPageSchema>;

/** Its name, made afresh for each write and never from its rows: a row kept again has the same id. */
export const leftFileSchema = defaultBranded(
  "LeftFile",
  z.string().regex(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.json$/u),
).schema();
export type LeftFile = Inferred<typeof leftFileSchema>;

/** What every write till now has left, by its file. */
export type LeftThere = ReadonlyMap<LeftFile, LeftToPage>;

const EVERY: LeftToPage = { rows: "every" };

const folderIn = (files: JsonFiles): JsonPath =>
  jsonPathSchema.parse(`${files.store}/${JSON_STORE_FILES.pagesToWrite}`);
const at = (files: JsonFiles, file: LeftFile): JsonPath =>
  jsonPathSchema.parse(`${folderIn(files)}/${file}`);

/** Left under the store's lock, before the facts: whole under its name or not there at all, and synced. */
export const leave = async (
  ops: FileOps,
  files: JsonFiles,
  rows: LeftToPage["rows"],
): Promise<LeftFile> => {
  const file = leftFileSchema.parse(`${crypto.randomUUID()}.json`);
  const text = canonicalJson(leftToPageSchema.parse({ rows }));
  await ops.writeWhole(at(files, file), fileTextSchema.parse(`${text}\n`));
  await ops.sync(at(files, file));
  return file;
};

/** One file's; `every` for one that's half there or of another shape: passed over, somebody's pages would be lost without a word. */
const readLeft = async (ops: FileOps, path: JsonPath): Promise<LeftToPage> => {
  const text = await ops.read(path);
  try {
    return leftToPageSchema.parse(JSON.parse(text ?? ""));
  } catch {
    return EVERY;
  }
};

/** The files in the folder: those left, and what a write stopped before its rename left beside them. */
const listed = async (ops: FileOps, files: JsonFiles) => {
  const paths = await ops.list(folderIn(files));
  const named = paths.map((path) => ({
    path,
    file: leftFileSchema.safeParse(path.slice(folderIn(files).length + 1)),
  }));
  return {
    left: named.flatMap(({ path, file }) => (file.success ? [{ path, file: file.data }] : [])),
    halves: named.flatMap(({ path, file }) => (file.success ? [] : [path])),
  };
};

/** The names of those left now. */
export const leftNames = async (ops: FileOps, files: JsonFiles): Promise<readonly LeftFile[]> => {
  const { left } = await listed(ops, files);
  return left.map(({ file }) => file);
};

/** What's been left, read under the store's lock, when no write is under way: so a half one there is a stopped write's, its facts never kept, and is taken away. */
export const leftThere = async (ops: FileOps, files: JsonFiles): Promise<LeftThere> => {
  const { left, halves } = await listed(ops, files);
  await Promise.all(halves.map((path) => ops.remove(path)));
  const read = await Promise.all(
    left.map(async ({ path, file }): Promise<readonly [LeftFile, LeftToPage]> => {
      const rows = await readLeft(ops, path);
      return [file, rows];
    }),
  );
  return new Map(read);
};

/** Whether one of these is still there: with none, somebody else has seen to them. */
export const anyStillThere = async (
  ops: FileOps,
  files: JsonFiles,
  own: Iterable<LeftFile>,
): Promise<boolean> => {
  const texts = await Promise.all([...own].map((file) => ops.read(at(files, file))));
  return texts.some((text) => text !== null);
};

/** Their pages written, or named stale: the files taken away, by name. */
export const seenTo = async (
  ops: FileOps,
  files: JsonFiles,
  left: Iterable<LeftFile>,
): Promise<void> => {
  await Promise.all([...left].map((file) => ops.remove(at(files, file))));
};

/** The rows to find pages by: those left that are in the logs, since one that isn't was undone or never written. */
export const rowsToPage = (left: LeftThere, inLogs: ReadonlySet<FactId>): LeftToPage["rows"] => {
  const each = [...left.values()].map(({ rows }) => rows);
  const named = each.filter((rows) => rows !== "every");
  if (named.length < each.length) return "every";
  const ids = new Set(named.flat());
  return [...ids].filter((id) => inLogs.has(id));
};

/** A migration's rewriter that leaves every page to be written, before any row is rewritten: a file from before it would name none. */
export const leavingEvery = (
  ops: FileOps,
  files: JsonFiles,
  by: OldRowsRewriter,
): OldRowsRewriter => ({
  ...by,
  rewrite: async (rows) => {
    const rewrite = await by.rewrite(rows);
    if (rewrite.gone.length > 0) await leave(ops, files, "every");
    return rewrite;
  },
});
