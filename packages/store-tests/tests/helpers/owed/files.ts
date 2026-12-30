import {
  chmodSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type FactId,
  type FilePath,
  filePathSchema,
  type HeldStore,
  JSON_STORE_FILES,
  JSONL_FS,
  STORE_FILES,
} from "dalbo-facts";
import { jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** A store's files on the disk: seen, compared, spoilt and shut to writing (slice-062d). */

/** What each file holds, by its path. */
export type Files = ReadonlyMap<FilePath, ShownWords>;

/** Every file and folder in one, its own among them; none where it isn't there. */
const within = (folder: FilePath): readonly FilePath[] =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, encoding: "utf8" }).map((name) =>
        filePathSchema.parse(join(folder, name)),
      )
    : [];
const filesWithin = (folder: FilePath): readonly FilePath[] =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => filePathSchema.parse(join(entry.parentPath, entry.name)))
    : [];

/** The folder a store's files are in, which for SQLite others' are too. */
const folderOf = (top: FilePath, store: HeldStore): FilePath => {
  if (store === JSONL_FS) return filePathSchema.parse(jsonRootIn(top));
  const folder = storeFolderIn(top);
  return filePathSchema.parse(store === "evolu" ? join(folder, STORE_FILES.evolu) : folder);
};
const isOf = (store: HeldStore, path: FilePath): boolean =>
  store !== "sqlite" || basename(path).startsWith(STORE_FILES.sqlite);

/** Whether the first of it is on the disk. */
export const isSeen = (top: FilePath, store: HeldStore): boolean =>
  within(folderOf(top, store)).some((path) => isOf(store, path));

export const filesOf = (top: FilePath, store: HeldStore): Files =>
  new Map(
    filesWithin(folderOf(top, store))
      .filter((path) => isOf(store, path))
      .map((path) => [path, shownWords(readFileSync(path).toString("base64"))]),
  );
/** How long each of its files is: what changes as a write reaches the disk. */
export const lengthsOf = (top: FilePath, store: HeldStore): ShownWords =>
  shownWords(
    filesWithin(folderOf(top, store))
      .filter((path) => isOf(store, path))
      .map((path) => `${path} ${String(statSync(path, { throwIfNoEntry: false })?.size)}`)
      .toSorted()
      .join("\n"),
  );
/** Whether a write of Evolu's or the JSON store's is under way, by the journal each keeps beside it till the write is whole. */
export const isJournalThere = (top: FilePath, store: HeldStore): boolean => {
  const folder = folderOf(top, store);
  return store === JSONL_FS
    ? existsSync(join(folder, JSON_STORE_FILES.store, JSON_STORE_FILES.journal))
    : readdirSync(folder).some((name) => name.endsWith(".db-journal"));
};
/** Asked over and over as a store is written: true once its journal has been there and is gone, which is when it has the write. */
export const hasItsWrite = (top: FilePath, store: HeldStore): (() => boolean) => {
  const seen = new Set<HeldStore>();
  return () => {
    if (!isJournalThere(top, store)) return seen.has(store);
    seen.add(store);
    return false;
  };
};
/** A file's bytes, where it's still there: SQLite's own beside its database go when it's let go. */
const bytesOf = (path: FilePath): Buffer | null => {
  try {
    return readFileSync(path);
  } catch (error) {
    if (existsSync(path)) throw error;
    return null;
  }
};
/** Whether these words are anywhere in its files, as they lie. */
export const isWrittenIn = (top: FilePath, store: HeldStore, words: FactId): boolean =>
  filesWithin(folderOf(top, store))
    .filter((path) => isOf(store, path))
    .some((path) => bytesOf(path)?.includes(words) === true);
/** The files its facts are in, by their paths, and no page or note beside them. */
export const factFilesOf = (top: FilePath, store: HeldStore): Files =>
  new Map([...filesOf(top, store)].filter(([path]) => keepsRows(path)));
/** Everything in the folder a store would be in, whatever it's of. */
export const allIn = (top: FilePath, store: HeldStore): readonly FilePath[] =>
  within(folderOf(top, store));

/** What a store keeps its rows in: a database's own file, or the logs. */
const keepsRows = (path: FilePath): boolean =>
  path.endsWith(STORE_FILES.sqlite) ||
  path.endsWith(".db") ||
  (path.endsWith(".jsonl") && path.includes(`/${JSON_STORE_FILES.store}/`));

const NOTES = "unfinished";
/** What says which writes were under way, gone from the store folder: as an older dalbo, which notes nothing, would leave it. */
export const takeNotesAway = (top: FilePath): void => {
  const folder = join(storeFolderIn(top), NOTES);
  const notes = readdirSync(folder);
  if (notes.length === 0) throw new Error("no write was noted");
  for (const name of notes) unlinkSync(join(folder, name));
};

const NO_STORES = "These are the words of a letter, and no store ever wrote them.\n";
/** Each file it keeps its rows in written over, with words that no store wrote. */
export const spoilt = (top: FilePath, store: HeldStore): void => {
  const kept = [...filesOf(top, store).keys()].filter((path) => keepsRows(path));
  if (kept.length === 0) throw new Error(`the ${store} store has no file with its rows`);
  for (const path of kept) writeFileSync(path, NO_STORES.repeat(200));
};

type Mode = Parameters<typeof chmodSync>[1];
interface Modes {
  readonly file: Mode;
  readonly folder: Mode;
}
const READ_ONLY: Modes = { file: 0o444, folder: 0o555 };
const AS_MADE: Modes = { file: 0o644, folder: 0o755 };
/** Its files to be read and not written, nor any added beside them; gives what puts that right. */
export const shutToWriting = (top: FilePath, store: HeldStore): (() => void) => {
  const files = [...filesOf(top, store).keys()];
  const own = folderOf(top, store);
  const folders = [own, ...within(own).filter((path) => !filesWithin(own).includes(path))];
  const set = ({ file, folder }: Modes) => {
    for (const path of files) chmodSync(path, file);
    // SQLite's is the store folder, whose locks every dalbo takes.
    if (store !== "sqlite") for (const path of folders) chmodSync(path, folder);
  };
  set(READ_ONLY);
  return () => {
    set(AS_MADE);
  };
};
