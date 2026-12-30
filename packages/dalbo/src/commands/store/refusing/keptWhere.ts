import { type FilePath, filePathSchema, type HeldStore, type StoreFolder } from "dalbo-facts";
import type { InFolder } from "#src/adapters/folderPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import type { Listed } from "#src/facts/layout/setUp.ts";

/** Where a store that a folder keeps in itself is, so that a refusal names its files, whichever it is (slice-062h, Design 8). */

/** Its own file, and what it keeps beside that, each that's there. */
export interface ItsFiles {
  readonly file: FilePath;
  readonly beside: readonly FilePath[];
}

/** What it keeps beside its file is moved with it: SQLite writes a `-wal` that's left over whatever file has the name next (slice-033d2). */
export const filesOf = async (
  ctx: Context,
  folder: StoreFolder,
  { keptAt }: InFolder,
): Promise<ItsFiles> => {
  const files = keptAt.beside.map((name) => filePathSchema.parse(`${folder}/${name}`));
  const there = await Promise.all(files.map((file) => ctx.files.exists(file)));
  return {
    file: filePathSchema.parse(`${folder}/${keptAt.file}`),
    beside: files.filter((_file, at) => there[at] === true),
  };
};

/** The folder's own store of that name: one that it can't keep in itself has no files to name here, and is a mistake of ours. */
export const inFolderOf = (
  ctx: Context,
  folder: StoreFolder,
  store: HeldStore | undefined,
): Promise<InFolder> => {
  const found = ctx.facts.inFolder(folder).find((each) => each.store === store);
  return found === undefined
    ? Promise.reject(new Error(`${String(store)} isn't kept in the store's folder`))
    : Promise.resolve(found);
};

/** Each of them, with what its own list was found to be. */
export const listsIn = (ctx: Context, folder: StoreFolder): Promise<readonly Listed[]> =>
  Promise.all(
    ctx.facts.inFolder(folder).map(async ({ store, list }): Promise<Listed> => {
      if (list === null) return { store, found: null };
      const found = await list.listFound();
      return { store, found };
    }),
  );
