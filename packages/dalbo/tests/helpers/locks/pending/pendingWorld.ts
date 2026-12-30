import type { Random } from "dalbo-vitest-preset";
import { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import { runCli } from "#src/cli/commands.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import {
  becauseFreeTextSchema,
  type DalboFacts,
  exitCodeSchema,
  type FactId,
  type FactOf,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  pidSchema,
} from "dalbo-facts";
import {
  type ContextLockTimes,
  type LockMeasure,
  lockMeasureSchema,
} from "#src/recording/usage/lockTimings.contract.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { IN_REPO } from "#tests/helpers/sliceCommands.ts";
import { configOf, SET_UP, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { byTurns, type Turn, type Turns } from "#tests/helpers/locks/byTurns.ts";
import {
  type Asked,
  type NameEnd,
  nameEndSchema,
  type OneStore,
  type RunPlace,
  runPlaceSchema,
  type Waiting,
  type Went,
} from "./pendingRuns.ts";

/**
 * One store and its pending file in memory, and runs of the command line at once on them, by turns (slice-033a, case
 * 14). SQLite's write is undone when its run is stopped before it ends, as its transaction is; Evolu's isn't. A
 * stopped run's lock is let go, as a process's is.
 */

const FOLDER = "/t";
const PENDING = `${FOLDER}/store.pending.jsonl`;

/** A write's own measures, two numbers no other run has. */
const measuresOf = (store: OneStore, at: RunPlace): readonly LockMeasure[] => {
  const lock = store === "sqlite" ? "sqlite" : "folder";
  return [
    { measureName: `${lock}-lock-waited`, measuredValue: 1000 + at, measureUnit: "ms" },
    { measureName: `${lock}-lock-longest-hold`, measuredValue: 2000 + at, measureUnit: "ms" },
  ].map((each) => lockMeasureSchema.parse(each));
};

const COMMAND = {
  write: ["slice", "add", "--name"],
  read: ["slices"],
  view: ["usage"],
} as const;

const wordsOf = ({ name, kind, author }: Asked) => [
  ...COMMAND[kind],
  ...(kind === "write" ? [name] : []),
  "--because",
  name,
  "--author",
  author,
];

/** A line, as far as this looks at it. */
const lineSchema = z.looseObject({
  fact: z.looseObject({ invokedBecause: becauseFreeTextSchema }),
  locks: z.unknown(),
});

/** Who a line is about; a torn one, nobody. */
const waitingIn = (line: FileText): readonly Waiting[] => {
  try {
    const { fact, locks } = lineSchema.parse(JSON.parse(line));
    return [{ name: fact.invokedBecause, locks: locks !== null && locks !== undefined }];
  } catch {
    return [];
  }
};

/** Everyone a whole file's lines are about. */
const waitingInAll = (text: FileText): readonly Waiting[] =>
  text.split("\n").flatMap((line) => waitingIn(fileTextSchema.parse(line)));

export interface PendingWorld {
  /** These, at once, each till it ends or is stopped. `begun` is called as each begins. */
  readonly run: (asked: readonly Asked[], begun?: (went: Went) => unknown) => Promise<void>;
  readonly went: readonly Went[];
  /** Every whole line waiting, in whichever file. */
  readonly waiting: () => readonly Waiting[];
  /** The files beside the store it waits in. */
  readonly files: () => readonly FilePath[];
  /** Every name a file beside the pending file has had, after that file's own. */
  readonly named: () => readonly NameEnd[];
  /** The store's runs, and its measures, by id; none that a run going now may still undo. */
  readonly ran: () => readonly (readonly [FactId, FactOf<DalboFacts, "commandRan">])[];
  readonly measured: () => readonly FactOf<DalboFacts, "measured">[];
}

type Rows = Fake["rows"][OneStore];

/** The store, its lock one run's at a time, and undone as each store undoes it. */
const storeOver = (fake: Fake, store: OneStore) => {
  const rows: Rows = fake.rows[store];
  /** Whose write it is, and the rows before it. */
  let held: { readonly turn: Turn; readonly before: ReadonlySet<FactId> } | null = null;
  const exclusive = <R>(turn: Turn, body: () => Promise<R>): Promise<R> =>
    turn.when(
      async () => {
        held = { turn, before: new Set(rows.keys()) };
        try {
          return await body();
        } finally {
          held = null;
        }
      },
      () => held === null,
    );
  return {
    /** What a stopped run leaves: its lock let go, and what it wrote undone where a store undoes it. */
    leftBy: (turn: Turn): void => {
      if (held?.turn !== turn) return;
      const { before } = held;
      if (store === "sqlite") for (const id of rows.keys()) if (!before.has(id)) rows.delete(id);
      held = null;
    },
    settled: () => (held === null ? [...rows] : []),
    /** `looks`: another run may write between a view's two looks, the store's and the files'. */
    factsFor: (turn: Turn, looks: boolean): Context["facts"] => ({
      ...fake.ctx.facts,
      open: async (judged, choice) => {
        const opened = await fake.ctx.facts.open(judged, choice);
        return {
          ...opened,
          list: (type) => (looks ? turn.when(() => opened.list(type)) : opened.list(type)),
          exclusive: (body) => exclusive(turn, body),
          writeUnderWayEnds: () => exclusive(turn, () => Promise.resolve()),
        };
      },
    }),
  };
};

/** The context one run has: its own process, clock, words and measures; the store and files everyone's. */
const contextOf = (
  fake: Fake,
  mine: Went,
  { at, turn, turns, facts }: { at: RunPlace; turn: Turn; turns: Turns; facts: Context["facts"] },
): Context & ContextLockTimes => {
  let [tick, measures] = [0, mine.measures];
  return {
    ...fake.ctx,
    processes: {
      ...fake.ctx.processes,
      pid: turn.pid,
      running: (pid) => Promise.resolve(turns.running(pid)),
    },
    files: turn.files(fake.ctx.files, (path) => path === FOLDER || path.startsWith(PENDING)),
    facts,
    now: () => Date.UTC(2026, 11, 22, 12, at, 0, (tick += 1)),
    print: (words) => {
      mine.printed.push(words);
    },
    printError: (words) => {
      mine.said.push(words);
    },
    lockTimes: {
      take: () => {
        const taken = measures;
        measures = [];
        return taken;
      },
    },
  };
};

const wentOf = (asked: Asked, store: OneStore, at: RunPlace): Went => ({
  ...asked,
  measures: asked.kind === "write" ? measuresOf(store, at) : [],
  began: false,
  code: null,
  printed: [],
  said: [],
});

/** `store` set up alone, empty, its pending file as `from` when it's given. */
const fakeWith = (store: OneStore, from: FileText | null): Fake => {
  const config = configOf(store, THIS_REPO, newest);
  return fakeContext({
    files: { ...workspaceFiles("dalbo-mono-repo"), ...(from === null ? {} : { [PENDING]: from }) },
    testStoreDir: `${FOLDER}/store`,
    seen: {
      ...SET_UP,
      config: readConfig(JSON.stringify(config)),
      [store === "sqlite" ? "evolu" : "sqlite"]: "absent",
    },
  });
};

/** `fake`, each file named from the pending file added to `named` as it's made. */
const namingIn = (fake: Fake, named: Set<NameEnd>): Fake => {
  const { files } = fake.ctx;
  const note = (path: FilePath): void => {
    if (path.startsWith(`${PENDING}.`)) named.add(nameEndSchema.parse(path.slice(PENDING.length)));
  };
  const noting: typeof files = {
    ...files,
    writeText: (path, text) => {
      note(path);
      return files.writeText(path, text);
    },
    rename: (from, to) => {
      note(to);
      return files.rename(from, to);
    },
  };
  return { ...fake, ctx: { ...fake.ctx, files: noting } };
};

/** What's read back of a world: who waits in the files, their names, and what the store has `settled`. */
const readBack = (
  fake: Fake,
  settled: ReturnType<typeof storeOver>["settled"],
): Pick<PendingWorld, "waiting" | "files" | "ran" | "measured"> => {
  const pendingFiles = () => [...fake.files].filter(([path]) => path.startsWith(PENDING));
  return {
    waiting: () => pendingFiles().flatMap(([, text]) => waitingInAll(fileTextSchema.parse(text))),
    files: () => pendingFiles().map(([path]) => filePathSchema.parse(path)),
    ran: () =>
      settled().flatMap(([id, { fact }]) =>
        fact.type === "commandRan" ? [[id, fact] as const] : [],
      ),
    measured: () => settled().flatMap(([, { fact }]) => (fact.type === "measured" ? [fact] : [])),
  };
};

export const pendingWorld = (
  random: Random,
  store: OneStore,
  from: FileText | null,
): PendingWorld => {
  const named = new Set<NameEnd>();
  const fake = namingIn(fakeWith(store, from), named);
  const { settled, leftBy, factsFor } = storeOver(fake, store);
  const went: Went[] = [];
  return {
    run: async (asked, begun) => {
      const turns = byTurns(random, pidSchema.parse(5000 + went.length));
      for (const each of asked) {
        const at = runPlaceSchema.parse(went.length);
        const mine = wentOf(each, store, at);
        went.push(mine);
        turns.add(
          async (turn) => {
            mine.began = true;
            begun?.(mine);
            void turn.stopped.then(() => {
              leftBy(turn);
            });
            const facts = factsFor(turn, mine.kind === "view");
            const code = await runCli(
              contextOf(fake, mine, { at, turn, turns, facts }),
              wordsOf(mine).map((word) => cliWordSchema.parse(word)),
              IN_REPO,
            );
            mine.code = exitCodeSchema.parse(code);
          },
          each.stopAfter,
          each.sameProcessAs,
        );
      }
      await turns.all();
    },
    went,
    named: () => [...named],
    ...readBack(fake, settled),
  };
};
