import { existsSync, mkdirSync, readdirSync, rmSync, statSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Living, SharedFolderNeeds, Wait } from "#src/sharedDalboFolder.contract.ts";
import {
  checkRunIdSchema,
  checkRunSchema,
  type LivingId,
  momentSchema,
} from "#src/sharedRecord.contract.ts";
import { type FolderPath, folderPathSchema, type Places } from "./places.ts";
import { type Connection, isBusy, openedToChange, openedToLook } from "./sqlite.ts";

/**
 * Who's there (slice-031h2, Design 3): each run and suite holds a lock on an empty file of its own, which the system lets go
 * of however its process ends. **A look only ever shares the lock,** so two who look at once never take each other for a holder.
 */

/** Between two tries at a lock that somebody's look has for a moment, or for a process that's ending to have gone. */
const A_MOMENT_MS: Wait = 5;
const TRIES = 2000;
const GONE = z.object({ code: z.literal("ENOENT") });
const NO_PROCESS = z.object({ code: z.literal("ESRCH") });

const NAME = /^(?<id>[0-9a-f-]{36})\.(?<pid>[1-9]\d*)$/u;
/** What SQLite calls a file's journal: the file's name, and this. */
const JOURNAL = "-journal";
const JOURNAL_NAME = /^(?<id>[0-9a-f-]{36})\.(?<pid>[1-9]\d*)-journal$/u;
const namedSchema = z.object({
  id: checkRunIdSchema,
  pid: z.preprocess(Number, checkRunSchema.shape.pid),
});

export interface LifeFile extends Omit<Living, "keptAt"> {
  readonly file: FolderPath;
}

/** Each file of who's there, held or not. */
export const filesIn = (running: FolderPath): readonly LifeFile[] =>
  readdirSync(running).flatMap((name) => {
    const named = namedSchema.safeParse(NAME.exec(name)?.groups);
    const file = folderPathSchema.parse(join(running, name));
    return named.success ? [{ ...named.data, file }] : [];
  });

/** What SQLite makes beside a file that's held, and leaves there when its process is killed or ends without closing it. */
interface Journal extends LifeFile {
  readonly journal: FolderPath;
}

const journalsIn = (running: FolderPath): readonly Journal[] =>
  readdirSync(running).flatMap((name) => {
    const named = namedSchema.safeParse(JOURNAL_NAME.exec(name)?.groups);
    const journal = folderPathSchema.parse(join(running, name));
    const file = folderPathSchema.parse(journal.slice(0, -JOURNAL.length));
    return named.success ? [{ ...named.data, file, journal }] : [];
  });

/** The file's time set to now; where somebody emptied the folder there's none, and that's no reason to stop a suite. */
const touched = (file: FolderPath) => {
  const now = new Date();
  try {
    utimesSync(file, now, now);
  } catch (error) {
    if (!GONE.safeParse(error).success) throw error;
  }
};

/** Whether this connection has its file's lock now, and keeps it till it's closed. */
export const locked = (connection: Connection): boolean =>
  !isBusy(() => {
    connection.exec(shownWords("begin exclusive"));
  });

/** Whether a process has its lock, by a look that shares it for a moment. A file that can't be looked at is thrown. */
export const isLocked = (file: FolderPath): boolean =>
  isBusy(() => {
    const looking = openedToLook(file);
    try {
      looking.all(shownWords("select count(*) from sqlite_master"));
    } finally {
      looking.close();
    }
  });

/** Whether a process has it. One that's cleared as it's looked at is nobody's, and so is a file that isn't one of these. */
const isHeld = (file: FolderPath) => {
  try {
    return isLocked(file);
  } catch {
    return false;
  }
};

/** Whether `pid` is a process now; one we may not signal is one. */
export const isProcess = (pid: Living["pid"]): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return !NO_PROCESS.safeParse(error).success;
  }
};

/** Ended at once. One that ended by itself, or that another suite ended first, is ended all the same. */
const killed = (pid: Living["pid"]) => {
  try {
    process.kill(pid, "SIGKILL");
  } catch (error) {
    if (!NO_PROCESS.safeParse(error).success) throw error;
  }
};

/** Tried till it's so, for 10 seconds; where it never was, a throw that says `ifNot`. */
const comesTrue = (pause: (wait: Wait) => void, isSo: () => boolean, ifNot: ShownWords) => {
  for (const wait of Array.from({ length: TRIES }, () => A_MOMENT_MS)) {
    if (isSo()) return;
    pause(wait);
  }
  throw new Error(ifNot);
};

/** Kept by the module, for as long as the process is: a connection nobody keeps is collected, and its lock goes with it. */
const HELD = new Set<Connection>();

const livingIn = (running: FolderPath): readonly Living[] =>
  filesIn(running).flatMap(({ id, pid, file }) => {
    const its = statSync(file, { throwIfNoEntry: false });
    if (its === undefined || !isHeld(file)) return [];
    return [{ id, pid, keptAt: momentSchema.parse(its.mtime.toISOString()) }];
  });

/** The files of processes that aren't there now, then each journal whose file is gone: those just taken away, and any left before. */
const deadCleared = (running: FolderPath) => {
  for (const each of filesIn(running)) {
    if (!isProcess(each.pid) && !isHeld(each.file)) rmSync(each.file, { force: true });
  }
  for (const { pid, file, journal } of journalsIn(running)) {
    if (!isProcess(pid) && !existsSync(file)) rmSync(journal, { force: true });
  }
};

export const lifeInFiles = (
  { running }: Places,
  pid: Living["pid"],
  pause: (wait: Wait) => void,
): SharedFolderNeeds["life"] => {
  mkdirSync(running, { recursive: true });
  const fileOf = (id: LivingId) => folderPathSchema.parse(join(running, `${id}.${pid}`));
  return {
    hold: (id) => {
      const connection = openedToChange(fileOf(id));
      comesTrue(pause, () => locked(connection), shownWords(`${fileOf(id)} can't be held`));
      HELD.add(connection);
    },
    keep: (id) => {
      touched(fileOf(id));
    },
    living: () => livingIn(running),
    clearDead: () => {
      deadCleared(running);
    },
    end: ({ id, pid: its }) => {
      killed(its);
      const isEnded = () => !filesIn(running).some((each) => each.id === id && isHeld(each.file));
      comesTrue(pause, isEnded, shownWords(`process ${its} was killed, and is still there`));
    },
  };
};
