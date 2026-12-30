import { link, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  type HeldLock,
  heldLockSchema,
  type StoreFolder,
} from "dalbo-facts";
import type { NotesUnderTheLock } from "dalbo-store-interface";
import {
  type KilledLog,
  type KilledReport,
  killedReportSchema,
} from "#src/recording/trouble/killed/killed.contract.ts";
import {
  type AllLeft,
  earliestOf,
  killedMade,
  type NoteLeft,
  wasWriting,
} from "#src/recording/trouble/killed/killedMade.ts";
import type { KilledIn } from "#src/recording/trouble/killed/lookedFirst.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";
import { holderBeside } from "./holderNotes.ts";
import {
  inNames,
  isDayFull,
  namesIn,
  oldestKept,
  oldTakenAway,
  placedIn,
  readIn,
  type ReportName,
  reportNameSchema,
  put,
  written,
} from "./reportFiles.ts";

/** The log of commands that ended with a lock, on Node: a file each in `trouble/`, beside the store's (slice-062g, Design 10). Nothing here ever throws, and nothing's read of it but the lock's own note where nobody was killed. */

/** Who's asking, which processes run, and the notes of writes. */
export interface KilledBy extends Pick<FactsTimed, "naming" | "version" | "running"> {
  readonly notesIn: (folder: StoreFolder) => Pick<NotesUnderTheLock, "all">;
}

/** A killed command's report, and its file. */
interface Filed {
  readonly file: FilePath;
  readonly report: KilledReport;
}

const nothing = (): void => {
  // what can't be logged changes nothing a command does
};

/** Those of one process that are there. */
const filedOf = async (
  trouble: FilePath,
  names: readonly ReportName[],
  process: KilledReport["process"],
): Promise<readonly Filed[]> => {
  const files = names
    .filter((name) => name.endsWith(`-${process}.json`))
    .map((name) => placedIn(trouble, name));
  const read = await Promise.all(files.map((file) => readIn(file, killedReportSchema)));
  return files.flatMap((file, at) => {
    const report = read[at] ?? null;
    return report === null ? [] : [{ file, report }];
  });
};

/** `report` put in `file` whole and in one step, and only where no file has its name: written beside it first, by a name no other finder has. */
const madeOnce = async (file: FilePath, report: KilledReport): Promise<void> => {
  const beside = filePathSchema.parse(`${file}.${report.found.process}.writing`);
  try {
    await written(beside, report);
    await link(beside, file);
  } finally {
    await rm(beside, { force: true });
  }
};

class NodeKilledLog implements KilledLog {
  readonly #by: KilledBy;
  readonly #folder: StoreFolder;
  readonly #trouble: FilePath;

  constructor(by: KilledBy, folder: StoreFolder) {
    this.#by = by;
    this.#folder = folder;
    this.#trouble = filePathSchema.parse(join(folder, "trouble"));
  }

  readonly found: KilledLog["found"] = async (lock) => {
    try {
      const left = await this.#leftWith(lock);
      if (left !== null) await this.#file(left);
    } catch {
      nothing();
    }
  };

  readonly settled: KilledLog["settled"] = async ({ process, at }, how) => {
    try {
      const names = await namesIn(this.#trouble);
      const filed = await filedOf(this.#trouble, names, process);
      for (const { file, report } of filed) {
        const { writing } = report;
        if (writing?.at === at && writing.settled === null) {
          await put(file, { ...report, writing: { ...writing, settled: how } });
        }
      }
    } catch {
      nothing();
    }
  };

  /** The note beside one lock, where its process is gone. */
  async #left(lock: HeldLock): Promise<NoteLeft | null> {
    const holder = await holderBeside(this.#folder, lock);
    if (holder === null) return null;
    const runs = await this.#by.running(holder.process);
    return runs ? null : { lock, holder };
  }

  /** What the last to have `lock` left, with what it left beside the other two; null where it let go. */
  async #leftWith(lock: HeldLock): Promise<AllLeft | null> {
    const first = await this.#left(lock);
    if (first === null) return null;
    const beside = heldLockSchema.options.filter((other) => other !== lock);
    const all = await Promise.all(beside.map((other) => this.#left(other)));
    const others = all.filter((note) => note?.holder.process === first.holder.process);
    return { first, others: others.filter((note) => note !== null) };
  }

  async #file(left: AllLeft): Promise<void> {
    const { process, clanker, command, since: at } = this.#by.naming.me();
    const since = earliestOf(left);
    if (since < oldestKept(at)) return;
    await mkdir(this.#trouble, { recursive: true });
    const names = await namesIn(this.#trouble);
    const isThere = await this.#isFiled(names, left);
    if (isThere || isDayFull(names, since)) return;
    const [dalbo, notes] = await Promise.all([
      this.#by.version(),
      this.#by.notesIn(this.#folder).all(),
    ]);
    const found = { at, process, clanker, command, dalbo };
    const report = killedMade({ left, writing: wasWriting(notes, left), found });
    const name = reportNameSchema.parse(`${inNames(since)}-${report.process}.json`);
    await madeOnce(placedIn(this.#trouble, name), report);
    await oldTakenAway(this.#trouble, names, at);
  }

  async #isFiled(names: readonly ReportName[], { first }: AllLeft): Promise<boolean> {
    const filed = await filedOf(this.#trouble, names, first.holder.process);
    return filed.some(({ report }) =>
      report.locks.some(({ lock, since }) => lock === first.lock && since === first.holder.since),
    );
  }
}

export const nodeKilledIn =
  (by: KilledBy): KilledIn =>
  (folder) =>
    new NodeKilledLog(by, folder);
