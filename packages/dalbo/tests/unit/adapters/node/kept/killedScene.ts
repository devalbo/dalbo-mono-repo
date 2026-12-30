import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  dalboVersionSchema,
  type FilePath,
  filePathSchema,
  type HeldLock,
  type Holder,
  type HolderNotes,
  lockFileOf,
  pidSchema,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { scratchFolder, UNNAMED } from "dalbo-facts/shared-test";
import type { Note } from "dalbo-store-interface";
import { nodeHolderNotes } from "#src/adapters/node/kept/holderNotes.ts";
import { nodeKilledIn } from "#src/adapters/node/kept/killedLog.ts";
import {
  type KilledLog,
  type KilledReport,
  killedReportSchema,
} from "#src/recording/trouble/killed/killed.contract.ts";
import { lookedFirst } from "#src/recording/trouble/killed/lookedFirst.ts";
import { DALBO, holderWith } from "#tests/unit/recording/trouble/killed/left.ts";

/** A store's folder where a killed command left something, looked at by others as a command does (slice-062g, Design 10). */

/** The process that finds it, unless a test says another. */
export const LIVES = pidSchema.parse(71);

export type FileName = ReturnType<typeof String.raw>;

/** One that has just had a lock: its log, its locks' notes that look first, and who it is. */
interface Finder {
  readonly log: KilledLog;
  readonly notes: HolderNotes;
  readonly me: Holder;
}

/** What's on the disk as it looks. */
interface Left {
  readonly folder: StoreFolder;
  readonly writes: readonly Note[];
}

const finderIn = ({ folder, writes }: Left, process: Holder["process"]): Finder => {
  const me = holderWith({
    process,
    clanker: "cl-b",
    command: "poll",
    since: "2026-12-29T16:20:00.000Z",
  });
  const running = (pid: Holder["process"]) => Promise.resolve(pid === process);
  const naming = { ...UNNAMED, me: () => me, notesIn: nodeHolderNotes({ pid: process, running }) };
  const killedIn = nodeKilledIn({
    naming,
    running,
    version: () => Promise.resolve(dalboVersionSchema.parse(DALBO)),
    notesIn: () => ({
      all: () => Promise.resolve(writes.map((note) => ({ is: "note", note }))),
    }),
  });
  return { log: killedIn(folder), notes: lookedFirst(naming, killedIn).notesIn(folder), me };
};

export interface KilledScene {
  readonly folder: StoreFolder;
  readonly trouble: FilePath;
  readonly finder: (process: Holder["process"]) => Finder;
  /** Where a lock's note is. */
  readonly besideOf: (lock: HeldLock) => FilePath;
  readonly leave: (lock: HeldLock, holder: Holder) => void;
  /** The names of the reports there. */
  readonly files: () => readonly FileName[];
  readonly read: (name: FileName) => KilledReport;
}

export const killedScene = (writes: readonly Note[]): KilledScene => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  const trouble = filePathSchema.parse(join(folder, "trouble"));
  const besideOf = (lock: HeldLock) =>
    filePathSchema.parse(join(folder, `${lockFileOf(lock)}.holder.json`));
  return {
    folder,
    trouble,
    finder: (process) => finderIn({ folder, writes }, process),
    besideOf,
    leave: (lock, holder) => {
      writeFileSync(besideOf(lock), JSON.stringify(holder));
    },
    files: () => (existsSync(trouble) ? readdirSync(trouble).toSorted() : []),
    read: (name) => {
      const text = readFileSync(join(trouble, name), "utf8");
      return killedReportSchema.parse(JSON.parse(text));
    },
  };
};
