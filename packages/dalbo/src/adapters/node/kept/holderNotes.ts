import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  type HeldLock,
  type Holder,
  type HolderNaming,
  holderSchema,
  lockFileOf,
  type NoteFound,
  type StoreFolder,
} from "dalbo-facts";
import type { Processes } from "#src/adapters/ports.ts";

/**
 * Who has each of a store folder's locks, on Node: a small file beside the lock's own (slice-033d1). It's a note, and never the
 * lock: one that can't be written, read or taken away changes nothing.
 */

const noteBeside = (folder: StoreFolder, lock: HeldLock): FilePath =>
  filePathSchema.parse(join(folder, `${lockFileOf(lock)}.holder.json`));

const nothing = (): void => {
  // a note's only for whoever waits: with none, they're told that none was left
};

const removed = (note: FilePath): Promise<void> => rm(note, { force: true }).catch(nothing);

/** What the note beside a lock says; null for none there, and one that can't be read, half written say. */
export const holderBeside = async (folder: StoreFolder, lock: HeldLock): Promise<Holder | null> => {
  try {
    const text = await readFile(noteBeside(folder, lock), "utf8");
    return holderSchema.parse(JSON.parse(text));
  } catch {
    return null;
  }
};

/** This process, and which others run. */
export type KnownProcesses = Pick<Processes, "pid" | "running">;

/** The notes of every store's folder, for this process: which it has left is known here, so it takes away no other's. */
export const nodeHolderNotes = ({ pid, running }: KnownProcesses): HolderNaming["notesIn"] => {
  const left = new Set<FilePath>();
  return (folder) => {
    const there = async (lock: HeldLock): Promise<NoteFound | null> => {
      const holder = await holderBeside(folder, lock);
      if (holder === null) return null;
      const runs = await running(holder.process);
      return runs ? { beside: lock, holder } : null;
    };
    return {
      had: (lock, holder) => {
        const note = noteBeside(folder, lock);
        // the folder's, held round SQLite's, says it already; and one there is a killed dalbo's, since this one has the lock (cl-rp1/779#4)
        if (lock === "sqlite" && left.has(noteBeside(folder, "folder"))) return removed(note);
        left.add(note);
        return writeFile(note, JSON.stringify(holder)).catch(nothing);
      },
      letGo: async (lock) => {
        const note = noteBeside(folder, lock);
        if (left.delete(note)) await removed(note);
      },
      who: async (lock) => {
        const found = await there(lock);
        if (found !== null || lock !== "sqlite") return found;
        const round = await there("folder");
        // never its own: it may have the folder's as it waits for SQLite's
        return round?.holder.process === pid ? null : round;
      },
    };
  };
};
