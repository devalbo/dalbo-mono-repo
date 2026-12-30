import {
  type Agent,
  type FactSchemas,
  JSONL_FS,
  type JsonRoot,
  lockedOver,
  type LockHold,
  type StoreFolder,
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
import { type JsonFiles, jsonFilesAt } from "#src/jsonFiles.ts";
import { looksIn } from "#src/jsonLook.ts";
import { readingAll } from "#src/reading/logsRead.ts";
import { journalFinished } from "#src/writing/jsonWrite.ts";
import { type JsonPorts, openJsonStore } from "#src/jsonStore.ts";
import { jsonFileIs } from "./fileIs.ts";
import { rewrittenIn } from "./rewritten.ts";
import { rowsOnceIn } from "./rowsAsWritten.ts";

/** The JSON store looked after as `StoreKeeping` asks (slice-062c): what `adapters` gives the rest of dalbo. It keeps no list of migrations, and no copy of itself: its history is git's. */

/** The store as it's opened: a write of its that can be undone, and pages kept beside its facts. */
export interface JsonOpened<S extends FactSchemas<S>> extends WriteUndoingStore<S>, KeepsPages {}

export interface JsonKeeping<S extends FactSchemas<S>>
  extends StoreKeeping<S, JsonOpened<S>, Agent>, KeptWhole, SaysWhatItCantTake<S> {}

/** What it touches: what an open store does, and its logs' folder. */
export interface JsonKeepingPorts extends JsonPorts {
  /** Whether a folder's there. */
  readonly isFolder: (at: JsonFiles["store"]) => boolean;
  /** A folder made, and those it's in; one that's there left as it is. */
  readonly madeFolder: (at: JsonFiles["store"]) => Promise<void>;
}

/** Where it is, and the hold of its folder's lock it's had under: null, and it takes its own. */
export interface JsonHeldAt {
  readonly root: JsonRoot;
  readonly held: LockHold | null;
}

/** One JSON store: its kinds of fact, what it touches, and where. */
interface Kept<S extends FactSchemas<S>> extends JsonHeldAt {
  readonly schemas: S;
  readonly ports: JsonKeepingPorts;
  readonly folder: StoreFolder;
  readonly files: JsonFiles;
}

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

/** Every row, opened for nobody, from every log, so a bad line in any refuses it (slice-070a): a stopped write's journal is finished under the lock before any's read. */
const everyRowOf = <S extends FactSchemas<S>>({
  schemas,
  ports,
  files,
  folder,
  held,
}: Kept<S>): ReturnType<JsonKeeping<S>["everyRow"]> => {
  const { ops } = ports;
  const { locking } = lockedOver({ ...ports, folder, held });
  const halfWritten = async () => {
    const journal = await ops.read(files.journal);
    return journal !== null;
  };
  const finished = async () => {
    await ports.stillCurrent();
    await journalFinished(ops, files);
  };
  const readAll = readingAll(ops, files, schemas, ports.said);
  const looks = { halfWritten, replay: () => locking(finished) };
  const everyLog = async () => {
    const { rows } = await readAll();
    return rows;
  };
  const { list } = looksIn({ schemas, holding: everyLog }, looks);
  return Promise.resolve({ list, [Symbol.asyncDispose]: () => Promise.resolve() });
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
        const store = await openJsonStore(schemas, at, ports, author, held);
        return { ...store, fileIs: jsonFileIs };
      },
    };
  };
