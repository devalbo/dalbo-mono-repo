import type { Random } from "dalbo-vitest-preset";
import type { Files } from "#src/adapters/filesPort.ts";
import { type FilePath, type FileText, fileTextSchema, type Pid, pidSchema } from "dalbo-facts";
import type { Asked as RunAsked } from "#tests/helpers/locks/pending/pendingRuns.ts";

/**
 * Several runs of dalbo at once in one process, one going at a time (slice-033a, case 14). Each asks before every
 * operation another run could see, and waits; the seed chooses whose is let through next, once every run has asked or
 * ended. So the order is the seed's alone, whatever the machine does, and nothing waits on a clock or on turns of the
 * event loop. One may be stopped after any of its operations, as a process killed then: that one done, or only its
 * beginning written, and nothing of the run after it.
 */

interface Asked {
  /** Whether it can go on now: a lock another run holds is waited for. */
  readonly free: () => boolean;
  readonly go: () => void;
}

/** One run, as the operations it asks for see it. */
export interface Turn {
  readonly pid: Pid;
  /** `run` done once it's this run's turn; never, once it's stopped. */
  readonly when: <R>(run: () => Promise<R>, free?: () => boolean) => Promise<R>;
  /** The files, each operation on one of `about` waited for; the run's stop is after one of these. */
  readonly files: (files: Files, about: About) => Files;
  /** Resolves when the run is stopped. */
  readonly stopped: Promise<void>;
}

export interface Turns {
  /**
   * A run to go with the others, stopped after `stopAfter` operations on files; null, never. `sameProcessAs`: the run
   * added at that place, its process number used again once it's over, as a machine does.
   */
  readonly add: (
    run: (turn: Turn) => Promise<void>,
    stopAfter: RunAsked["stopAfter"],
    sameProcessAs?: RunAsked["sameProcessAs"],
  ) => void;
  /** Every run added let go on till each has ended or stopped. */
  readonly all: () => Promise<void>;
  /** Whether a process of that id is still going. */
  readonly running: (pid: Pid) => boolean;
}

/** Told once: `heard` resolves at the first `tell` since it was last asked for. */
const bell = () => {
  let ring = Promise.withResolvers<void>();
  return {
    heard: () => ring.promise,
    tell: () => {
      ring.resolve();
      ring = Promise.withResolvers<void>();
    },
  };
};

/** A promise that never settles: what a stopped run is given. */
const NEVER_BACK = <R>(): Promise<R> => Promise.withResolvers<R>().promise;

/** As Node refuses a file that isn't there: with its code, which the fake's own error leaves out. */
const asNode = async <R>(done: Promise<R>): Promise<R> => {
  try {
    return await done;
  } catch (error) {
    const gone = error instanceof Error && error.message.startsWith("ENOENT");
    throw gone ? Object.assign(error, { code: "ENOENT" }) : error;
  }
};

interface Going {
  readonly pid: Pid;
  readonly asks: Asked[];
  readonly bell: ReturnType<typeof bell>;
  begun: boolean;
  over: boolean;
  /** Operations on files left before it's stopped; null, never stopped. */
  left: RunAsked["stopAfter"];
}

/** One operation waited for and done. */
type Operation = <R>(whole: () => Promise<R>) => Promise<R>;
type About = (path: FilePath) => boolean;

const looksOver = (
  under: Files,
  about: About,
  operation: Operation,
): Pick<Files, "readText" | "exists" | "list"> => {
  const at = <R>(path: FilePath, whole: () => Promise<R>) =>
    about(path) ? operation(whole) : whole();
  return {
    readText: (path) => at(path, () => under.readText(path)),
    exists: (path) => at(path, () => under.exists(path)),
    list: (folder) => at(folder, () => under.list(folder)),
  };
};

const changesOver = (
  under: Files,
  about: About,
  { operation, torn }: { operation: Operation; torn: (text: FileText) => FileText },
): Pick<Files, "remove" | "rename" | "writeText"> => ({
  remove: (path) => (about(path) ? operation(() => under.remove(path)) : under.remove(path)),
  rename: (from, to) =>
    about(from) ? operation(() => under.rename(from, to)) : under.rename(from, to),
  // Two operations, as another run may see a file half written. One moved meanwhile is written where it went, too late
  // for whoever read it there: here, nowhere.
  writeText: async (path, text) => {
    if (about(path)) {
      await operation(() => under.writeText(path, torn(text)));
      await operation(async () => {
        const exists = await under.exists(path);
        if (exists) await under.writeText(path, text);
      });
    } else await under.writeText(path, text);
  },
});

const turnOf = (going: Going, random: Random): Turn => {
  const stop = Promise.withResolvers<void>();
  const when: Turn["when"] = (run, free = () => true) => {
    if (going.over) return NEVER_BACK();
    const { promise, resolve } = Promise.withResolvers<void>();
    going.asks.push({ free, go: resolve });
    going.bell.tell();
    return promise.then(run);
  };
  const operation: Operation = (whole) =>
    when(async () => {
      if (going.left !== null) going.left -= 1;
      if (going.left !== 0) return asNode(whole());
      going.over = true;
      going.asks.length = 0;
      await whole().catch(() => null);
      stop.resolve();
      going.bell.tell();
      return NEVER_BACK();
    });
  /** A text's beginning: short of its last line's end, so that line is torn. */
  const torn = (text: FileText) =>
    fileTextSchema.parse(text.slice(0, random.below(Math.max(text.length - 2, 1))));
  const files: Turn["files"] = (under, about) => ({
    ...under,
    ...looksOver(under, about, operation),
    ...changesOver(under, about, { operation, torn }),
  });
  return { pid: going.pid, when, files, stopped: stop.promise };
};

/** The next of the runs still `going` let go on, the seed's choice of those that can, once each has asked or ended. */
const nextGoesOn = async (going: () => readonly Going[], random: Random): Promise<void> => {
  for (const each of going()) {
    while (each.asks.length === 0 && !each.over) await each.bell.heard();
  }
  const ready = going().filter(({ asks }) => asks[0]?.free() === true);
  const next = ready[random.below(Math.max(ready.length, 1))];
  if (next === undefined && going().length > 0) throw new Error("every run waits on another");
  next?.asks.shift()?.go();
};

/** `firstPid`: numbers no other `byTurns` on the same files gives, or a gone run's file would look like a live one's. */
export const byTurns = (random: Random, firstPid: Pid): Turns => {
  const runs: Going[] = [];
  const failed: unknown[] = [];
  const going = () => runs.filter(({ over }) => !over);
  return {
    add: (run, stopAfter, sameProcessAs = null) => {
      const earlier = sameProcessAs === null ? undefined : runs[sameProcessAs];
      const mine: Going = {
        pid: earlier?.pid ?? pidSchema.parse(firstPid + runs.length),
        asks: [],
        bell: bell(),
        begun: false,
        over: false,
        left: stopAfter,
      };
      runs.push(mine);
      const turn = turnOf(mine, random);
      // Its start waits its turn too, so a run may begin once others have gone.
      void turn
        .when(
          () => {
            mine.begun = true;
            return run(turn);
          },
          () => earlier?.over !== false,
        )
        .catch((error: unknown) => {
          failed.push(error);
        })
        .finally(() => {
          mine.over = true;
          mine.bell.tell();
        });
    },
    all: async () => {
      while (going().length > 0) await nextGoesOn(going, random);
      if (failed.length > 0) throw new AggregateError(failed, "a run threw");
    },
    running: (pid) => going().some((each) => each.begun && each.pid === pid),
  };
};
