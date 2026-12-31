import {
  type Agent,
  type FactSchemas,
  JSONL_FS,
  lockedOver,
  type StoreFolder,
  DEFAULT_LISTS,
} from "dalbo-facts";
import {
  type KeepsPages,
  type KeptWhole,
  type StoreKeeping,
  type SaysWhatItCantTake,
  takesAnything,
  wholeAlone,
  type WriteUndoingStore,
} from "dalbo-store-interface";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { openJsonStore } from "#src/jsonStore.ts";
import type { JsonHeldAt, JsonKeepingPorts, Kept } from "./storeGiven.ts";
import { everyRowOf } from "./everyRow.ts";
import { jsonFileIs } from "./fileIs.ts";
import { rewrittenIn } from "./rewritten.ts";
import { rowsOnceIn } from "./rowsAsWritten.ts";

/** The JSON store looked after as `StoreKeeping` asks (slice-062c): what `adapters` gives the rest of dalbo. It keeps no list of migrations, and no copy of itself: its history is git's. */

/** The store as it's opened: a write of its that can be undone, and pages kept beside its facts. */
export interface JsonOpened<S extends FactSchemas<S>> extends WriteUndoingStore<S>, KeepsPages {}

export interface JsonKeeping<S extends FactSchemas<S>>
  extends StoreKeeping<S, JsonOpened<S>, Agent>, KeptWhole, SaysWhatItCantTake<S> {}

/** Whose databases a step opened, or made: nobody's, its logs being everybody's. */
const NOBODYS: readonly Agent[] = [];

/** Its folder: there or not, made, and brought up with nothing to do. */
const folderOf = <S extends FactSchemas<S>>({
  ports,
  files,
}: Kept<S>): Pick<
  JsonKeeping<S>,
  "isThere" | "madeFor" | "broughtUp" | "cantTake" | keyof KeptWhole
> => {
  const isThere = () => ports.isFolder(files.store);
  return {
    isThere,
    ...wholeAlone(JSONL_FS, isThere),
    ...takesAnything,
    madeFor: () => ports.madeFolder(files.store),
    broughtUp: () => Promise.resolve(NOBODYS),
  };
};

/** Its rows for a migration, read under the folder's lock. */
const readOf =
  <S extends FactSchemas<S>>({
    ports,
    files,
    folder,
    held,
  }: Kept<S>): JsonKeeping<S>["rowsAsWritten"] =>
  () => {
    const { locking } = lockedOver({ ...ports, folder, held });
    return locking(() => rowsOnceIn(ports.ops, files));
  };

/** What a migration makes of them, under the same lock. */
const rewritingOf =
  <S extends FactSchemas<S>>({
    ports,
    files,
    folder,
    held,
  }: Kept<S>): JsonKeeping<S>["rewritten"] =>
  async (rewriting) => {
    const { locking } = lockedOver({ ...ports, folder, held });
    await locking(() => rewrittenIn(ports.ops, files, rewriting));
    return NOBODYS;
  };

export const jsonKeeping =
  <S extends FactSchemas<S>>(schemas: S, ports: JsonKeepingPorts, { root, held }: JsonHeldAt) =>
  (folder: StoreFolder): JsonKeeping<S> => {
    const kept = { schemas, ports, folder, root, held, files: jsonFilesAt(root) };
    return {
      ...folderOf(kept),
      rowsAsWritten: readOf(kept),
      rewritten: rewritingOf(kept),
      everyRow: () => everyRowOf(kept),
      opened: async (author) => {
        const at = { root, lockFolder: folder };
        const store = await openJsonStore(schemas, at, ports, author, held, DEFAULT_LISTS);
        return { ...store, fileIs: jsonFileIs };
      },
    };
  };
