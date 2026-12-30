import { basename, join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { fileTextSchema, type StoreFolder } from "dalbo-facts";
import {
  type EndedNote,
  type EndedNotes,
  type Note,
  type NoteFound,
  type NoteName,
  noteNameSchema,
  noteSchema,
  type NotesUnderTheLock,
} from "dalbo-store-interface";
import { type FileOps, HALF_WRITTEN, type JsonPath, jsonPathSchema } from "dalbo-store-json";

/**
 * The notes of writes under way or stopped, a file each in `unfinished/`, in the store's folder (slice-062g, Design 1 and 2). A file there
 * that isn't named as a note is somebody else's, as a Mac's `.DS_Store`, and is let be.
 */

const UNFINISHED = "unfinished";
const ENDING = ".json";

/** A note's file, from the store's folder. */
export const noteFileOf = (name: NoteName): ShownWords =>
  shownWords(`${UNFINISHED}/${name}${ENDING}`);

/** A note as its file has it; none where the file has gone since it was listed, since whoever finished it took it away. */
const readAt = async (ops: FileOps, path: JsonPath): Promise<readonly NoteFound<Note>[]> => {
  const named = noteNameSchema.safeParse(basename(path, ENDING));
  if (!named.success || !path.endsWith(ENDING)) return [];
  const text = await ops.read(path);
  if (text === null) return [];
  try {
    const note = noteSchema.parse(JSON.parse(text));
    if (note.name === named.data) return [{ is: "note", note }];
  } catch {
    // one that's cut short or no note is named, as one under another's name is, and let be
  }
  return [{ is: "unreadable", name: named.data }];
};

const nothing = (): void => {
  // a half-written note that stays is read by nobody
};

/** Whether a file is a note that was never whole: under the lock, by a command that was killed. */
const isHalfWritten = (path: JsonPath): boolean => {
  const ending = `${ENDING}${HALF_WRITTEN}`;
  return path.endsWith(ending) && noteNameSchema.safeParse(basename(path, ending)).success;
};

/** Those of `paths` taken away. */
const halfWrittenAway = async (ops: FileOps, paths: readonly JsonPath[]): Promise<void> => {
  const half = paths.filter((path) => isHalfWritten(path));
  await Promise.all(half.map((path) => ops.remove(path).catch(nothing)));
};

/** What anybody may trust: one looked at under the lock. One that can't be read is named to anybody too. */
const endedOf = (found: NoteFound<Note>): readonly NoteFound<EndedNote>[] => {
  if (found.is === "unreadable") return [found];
  return found.note.is === "ended" ? [{ is: "note", note: found.note }] : [];
};

/** Where the notes of a store's folder are. */
interface Kept {
  readonly folder: JsonPath;
  readonly fileOf: (name: NoteName) => JsonPath;
}

const keptIn = (store: StoreFolder): Kept => ({
  folder: jsonPathSchema.parse(join(store, UNFINISHED)),
  fileOf: (name) => jsonPathSchema.parse(join(store, noteFileOf(name))),
});

/** A note put in its file whole, and sure to be there after a power cut. */
const keeping =
  (ops: FileOps, { folder, fileOf }: Kept) =>
  async (note: Note): Promise<void> => {
    const file = fileOf(note.name);
    await ops.writeWhole(file, fileTextSchema.parse(JSON.stringify(note)));
    await ops.sync(file);
    // The folder itself, which the first note makes, is in the store's.
    await ops.sync(folder);
  };

export const unfinishedNotes = (
  store: StoreFolder,
  ops: FileOps,
): EndedNotes & NotesUnderTheLock => {
  const { folder, fileOf } = keptIn(store);
  const kept = keeping(ops, { folder, fileOf });
  const all = async (): Promise<readonly NoteFound<Note>[]> => {
    const paths = await ops.list(folder);
    // A note's name begins with its time, so in their names' order they're oldest first.
    const found = await Promise.all(paths.toSorted().map((path) => readAt(ops, path)));
    return found.flat();
  };
  return {
    all,
    ended: async () => {
      const found = await all();
      return found.flatMap((one) => endedOf(one));
    },
    begin: async (note) => {
      const paths = await ops.list(folder);
      await halfWrittenAway(ops, paths);
      await kept(note);
    },
    lookedAt: kept,
    takeAway: (name) => ops.remove(fileOf(name)),
  };
};
