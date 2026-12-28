import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  type DalboFacts,
  type durationMsSchema,
  type FactStore,
  JSONL_FS,
  type LockTimes,
  type Readings,
} from "dalbo-facts";
import type { JsonStore } from "dalbo-store-json";
import type { SqliteStore } from "dalbo-store-sqlite";
import type { CompileCacheState } from "./node/compileCache/compileCache.contract.ts";
import type { Facts, Processes, Timings } from "./ports.ts";

/**
 * dalbo's own timings, when asked for (slice-002a1's plan, Design 1; devalbo, at 002a's validation:
 * "it's probably more important to measure performance of each DB instance/implementation rather
 * than total time"). The stores and the processes are wrapped where they come in, so each store's
 * open, writes and lists (SQLite and Evolu apart) and each git command are timed, and no command
 * changes; the summary is printed once the command is done.
 */

/** What was timed: `sqlite write`, `evolu list slice`, `git rev-parse`. */
const timingLabelSchema = defaultBranded("TimingLabel", z.string().min(1)).schema();
type TimingLabel = Inferred<typeof timingLabelSchema>;

/** A label as it's put together, before it's read. */
type LabelGiven = z.input<typeof timingLabelSchema>;

const label = (raw: LabelGiven): TimingLabel => timingLabelSchema.parse(raw);

/** Milliseconds as a clock reads them, and as they're added up. */
type Ms = z.input<typeof durationMsSchema>;

const timesSchema = counted("how many times a thing was timed", z.int().nonnegative());

/** What one label came to. */
interface Total {
  readonly count: Inferred<typeof timesSchema>;
  readonly ms: Ms;
}

/** A clock in milliseconds, finer than the wall clock: `performance.now` in Node. */
export type Clock = () => Ms;

/** Timings that record nothing and report nothing: dalbo when they aren't asked for. */
export const NO_TIMINGS: Timings = { report: () => null };

/** `timings`, and last whether Node's compile cache was on (slice-031c). */
export const withCompileCache = (timings: Timings, state: CompileCacheState): Timings => ({
  report: () => {
    const report = timings.report();
    return report === null ? null : shownWords(`${report}\n  compile cache: ${state}`);
  },
});

/** Each label's count and total, in the order first timed, and how long the whole took. */
const summary = (totals: ReadonlyMap<TimingLabel, Total>, whole: Ms): ShownWords =>
  shownWords(
    [
      `dalbo: timings, in ms, ${whole.toFixed(1)} in all:`,
      ...[...totals].map(
        ([what, { count, ms }]) => `  ${what}${count > 1 ? ` ×${count}` : ""}  ${ms.toFixed(1)}`,
      ),
    ].join("\n"),
  );

/** The timings being taken, and what wraps the stores and processes to take them. */
export interface Timing {
  readonly timings: Timings;
  readonly facts: (facts: Facts) => Facts;
  readonly processes: (processes: Processes) => Processes;
  /** Each lock's waits and holds, a line for each; a refusal has none of its own (slice-033a). */
  readonly lockTimes: LockTimes;
}

type Totals = Map<TimingLabel, Total>;

/** `ms` more under `what`, counted. */
const added = (totals: Totals, what: TimingLabel, ms: Ms): void => {
  const before = totals.get(what) ?? { count: timesSchema.parse(0), ms: 0 };
  totals.set(what, { count: timesSchema.parse(before.count + 1), ms: before.ms + ms });
};

/** The locks' waits and holds, added to `totals` as they're told. */
const lockTimesInto = (totals: Totals): LockTimes => ({
  waited: (lock, ms) => {
    added(totals, label(`${lock} lock wait`), ms);
  },
  held: (lock, ms) => {
    added(totals, label(`${lock} lock held`), ms);
  },
  refused: () => {
    // its wait is told; a refusal has no line of its own
  },
});

/** Times `work` under `what`, adding it to `totals`. */
const timed = async <R>(
  clock: Clock,
  totals: Totals,
  what: TimingLabel,
  work: () => Promise<R>,
): Promise<R> => {
  const began = clock();
  try {
    return await work();
  } finally {
    added(totals, what, clock() - began);
  }
};

/** Runs `work`, its time added under `what`. */
type Time = <R>(what: LabelGiven, work: () => Promise<R>) => Promise<R>;

/** What a store reads at one moment, and what it's asked under the lock (slice-033c), timed by `time`. */
const readingsOf = (
  kind: LabelGiven,
  inner: Readings<DalboFacts>,
  time: Time,
): Readings<DalboFacts> => ({
  readTogether: (kinds) => time(`${kind} readTogether`, () => inner.readTogether(kinds)),
  addedSince: (type, known) =>
    time(`${kind} addedSince ${type}`, () => inner.addedSince(type, known)),
  // Its wait is the lock's, timed there.
  writeUnderWayEnds: () => inner.writeUnderWayEnds(),
});

/** What the JSON store does under its lock, timed by `time`; the lock's own wait is in none of its writes. */
const heldByJson = (
  inner: JsonStore<DalboFacts>,
  time: Time,
): Pick<JsonStore<DalboFacts>, "writeHeld" | "keepHeld" | "staging" | "everyPage"> => ({
  writeHeld: (facts, hold) => time(`${JSONL_FS} writeHeld`, () => inner.writeHeld(facts, hold)),
  keepHeld: (rows, hold) => time(`${JSONL_FS} keepHeld`, () => inner.keepHeld(rows, hold)),
  staging: (body) => time(`${JSONL_FS} staging`, () => inner.staging(body)),
  everyPage: (check) => time(`${JSONL_FS} everyPage`, () => inner.everyPage(check)),
});

/** SQLite's part of parity, beyond what every store has. */
const heldBySqlite = (
  inner: SqliteStore<DalboFacts>,
  time: Time,
): Pick<SqliteStore<DalboFacts>, "writeHeld" | "keepHeld" | "rewrite"> => ({
  writeHeld: (facts, then) => time("sqlite writeHeld", () => inner.writeHeld(facts, then)),
  keepHeld: (rows, then) => time("sqlite keepHeld", () => inner.keepHeld(rows, then)),
  rewrite: (gone, rows) => time("sqlite rewrite", () => inner.rewrite(gone, rows)),
});

/**
 * Timings on `clock`, from now: the stores and processes wrapped to record into them. SQLite's held
 * write is timed as its write is, Evolu's write within it.
 */
export const timingOn = (clock: Clock): Timing => {
  const began = clock();
  const totals: Totals = new Map();
  const time: Time = (what, work) => timed(clock, totals, label(what), work);
  const store = (kind: LabelGiven, inner: FactStore<DalboFacts>): FactStore<DalboFacts> => ({
    batches: inner.batches,
    write: (facts) => time(`${kind} write`, () => inner.write(facts)),
    keep: (rows) => time(`${kind} keep`, () => inner.keep(rows)),
    list: (type) => time(`${kind} list ${type}`, () => inner.list(type)),
    exclusive: (body) => inner.exclusive(body),
    [Symbol.asyncDispose]: () =>
      time(`${kind} close`, async () => {
        await inner[Symbol.asyncDispose]();
      }),
  });
  return {
    timings: { report: () => summary(totals, clock() - began) },
    lockTimes: lockTimesInto(totals),
    facts: (facts) => ({
      ...facts,
      openSqlite: async (judged, author) => {
        const inner = await time("sqlite open", () => facts.openSqlite(judged, author));
        const read = readingsOf("sqlite", inner, time);
        return { ...inner, ...store("sqlite", inner), ...read, ...heldBySqlite(inner, time) };
      },
      openJson: async (judged, as) => {
        const inner = await time(`${JSONL_FS} open`, () => facts.openJson(judged, as));
        const read = readingsOf(JSONL_FS, inner, time);
        return { ...inner, ...store(JSONL_FS, inner), ...read, ...heldByJson(inner, time) };
      },
      openEvolu: async (judged, as) => {
        const inner = await time("evolu open", () => facts.openEvolu(judged, as));
        return { ...inner, ...store("evolu", inner) };
      },
      open: async (judged, choice) => {
        const inner = await time(`${choice.kind} open`, () => facts.open(judged, choice));
        return { ...store(choice.kind, inner), ...readingsOf(choice.kind, inner, time) };
      },
    }),
    processes: (processes) => ({
      ...processes,
      run: (tool, args, cwd, input, given) =>
        time(`${tool} ${args[0] ?? ""}`.trim(), () => processes.run(tool, args, cwd, input, given)),
    }),
  };
};
