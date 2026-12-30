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
import { type FileOps, type JsonPath, jsonPathSchema } from "dalbo-store-json";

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

/** What anybody may trust: one looked at under the lock. One that can't be read is named to anybody too. */
const endedOf = (found: NoteFound<Note>): readonly NoteFound<EndedNote>[] => {
  if (found.is === "unreadable") return [found];
  return found.note.is === "ended" ? [{ is: "note", note: found.note }] : [];
};

export const unfinishedNotes = (
  folder: StoreFolder,
  ops: FileOps,
): EndedNotes & NotesUnderTheLock => {
  const all = async (): Promise<readonly NoteFound<Note>[]> => {
    const paths = await ops.list(jsonPathSchema.parse(join(folder, UNFINISHED)));
    // A note's name begins with its time, so in their names' order they're oldest first.
    const found = await Promise.all(paths.toSorted().map((path) => readAt(ops, path)));
    return found.flat();
  };
  const fileOf = (name: Note["name"]): JsonPath =>
    jsonPathSchema.parse(join(folder, noteFileOf(name)));
  const kept = async (note: Note): Promise<void> => {
    const file = fileOf(note.name);
    await ops.writeWhole(file, fileTextSchema.parse(JSON.stringify(note)));
    await ops.sync(file);
    // The folder itself, which the first note makes, is in the store's.
    await ops.sync(jsonPathSchema.parse(join(folder, UNFINISHED)));
  };
  return {
    all,
    ended: async () => {
      const found = await all();
      return found.flatMap((one) => endedOf(one));
    },
    begin: kept,
    lookedAt: kept,
    takeAway: (name) => ops.remove(fileOf(name)),
  };
};
