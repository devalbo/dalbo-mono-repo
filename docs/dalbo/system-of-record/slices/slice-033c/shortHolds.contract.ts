import type {
  Agent,
  DalboFacts,
  FactId,
  FactOf,
  FactSchemas,
  FactType,
  StoredOf,
  Timestamp,
  Written,
} from "dalbo-facts";

/**
 * slice-033c: a command reads with no lock, and takes it only to decide and write (devalbo, 2026-12-26: "i believe there's a lock that
 * can be managed better"). By cl-albo1, 2026-12-26; the second version. In `packages/facts/src/stores/`, beside `FactStore`, which has
 * `readThenWrite` in place of `exclusive`, as a command sees it.
 */

/**
 * The rows of the kinds a command named, read already, **all of one moment:** a write's rows, of whatever kinds, are all here or none is. No store is asked again. A kind it didn't name doesn't compile.
 */
export interface RowsRead<S extends FactSchemas<S>, T extends FactType<S>> {
  readonly list: <K extends T>(kind: K) => readonly StoredOf<S, K>[];
}

/**
 * When the reading begins. `now`; or, for a look that tells what's new by its time (`poll`, `sliks receipts`, `slices --changed`), once a
 * write that was under way has ended: a row's time is taken under the lock, so one timed before the look began is then there to be read,
 * and none is lost between two looks (cl-rp1/666#3). Such a look waits as any waiter does, `STORE_LOCKED` past the wait, and holds nobody up: it finds the lock
 * free and lets it go at once.
 */
export type ReadingBegins = "now" | "after-the-write-under-way";

/**
 * A store's part: how a write under way is waited for. **The first lock its writes take, had and let go, and no other,** so a look never takes a lock to write (Design 10; cl-ops1/925,
 * cl-rv1/761). The JSON store's and Evolu's is the folder's; SQLite's alone, its own; the combined store's, the JSON store's where it has one, and else SQLite's.
 */
export type WriteUnderWayEnds = () => Promise<void>;

/** What's read, and when: the same for a command that only reads and one that then writes. */
export interface Reading<S extends FactSchemas<S>, T extends FactType<S>, F> {
  readonly begins: ReadingBegins;
  /** What has to be read before the rows: the boxes' files, listed first since a file is written after its row, and the pending runs. */
  readonly first: () => Promise<F>;
  /** Every kind the command reads, in either half. */
  readonly kinds: readonly T[];
}

/**
 * On `FactStore`, **for a command that only reads:** `poll --check`, `sliks receipts` and `slices --changed`. A call of its own, and not
 * `readThenWrite` with nothing to write (devalbo, 2026-12-27: "maybe we need a second type of method/call"; "don't overload this one if it
 * doesn't map well"). It has no way to write.
 */
export type ReadsOnly<S extends FactSchemas<S>> = <T extends FactType<S>, F>(
  reading: Reading<S, T, F>,
) => Promise<{ readonly rows: RowsRead<S, T>; readonly first: F }>;

/** What was worked out before the lock: that there's something to write, or that the command is done, and the lock is never taken. */
export type Before<B, R> =
  | { readonly is: "hold"; readonly found: B }
  | { readonly is: "done"; readonly answer: R };

/** A command that reads and then writes, in the order its parts run. */
export interface ReadThenWrite<
  S extends FactSchemas<S>,
  T extends FactType<S>,
  F,
  B,
  R,
> extends Reading<S, T, F> {
  /** With no lock: it may print, refuse, and take its time. It has no time to put in a row. */
  readonly before: (rows: RowsRead<S, T>, first: F) => Promise<Before<B, R>>;
  /**
   * Under the lock: what to write, and **the store writes it, so a command has no write of its own to call.** `rows` are those `before` had
   * and every one added since, and `at` is taken once the lock is had, so rows' times go in the order they're written. **It decides all of it
   * again by these rows:** the highest number, whether a move is allowed, whether a label was said. What `before` found is for what to print
   * and what to ask, and never what's decided by, but for a poll's marks. It asks no file and no git, and prints nothing.
   *
   * What git or a file said comes from `before`, as a `slice start`'s commit and its plan's blob do, and goes into the rows as it is; whether it
   * may be written is decided here, so one started meanwhile is refused (cl-rp1/680#2).
   */
  readonly decide: (
    rows: RowsRead<S, T>,
    at: Timestamp,
    first: F,
    found: B,
  ) => Promise<Decided<S, R>>;
}

/** What to write, in one write, all or none, and the command's answer; `facts` null where it found nothing to write, or refuses. */
export interface Decided<S extends FactSchemas<S>, R> {
  readonly facts: readonly [FactOf<S>, ...FactOf<S>[]] | null;
  readonly answer: R;
}

/**
 * On `FactStore`, **for a command that reads and then writes, the one call it does both by** (devalbo, 2026-12-27: "ideally, we can add the query/mark read concept into
 * a single method call in store interface"): read together, then the lock, what's new, decided, written, let go. `written` is null where
 * nothing was. It's every kind of store's, and knows nothing of messages: that a poll marks what it showed is the poll's `decide`.
 *
 * **A store opened under a hold it was given** (`init`) reads and writes under that one, and takes none. A store whose version has moved on
 * meanwhile throws `StoreMovedOn`, nothing written.
 */
export type ReadsThenWrites<S extends FactSchemas<S>> = <T extends FactType<S>, F, B, R>(
  command: ReadThenWrite<S, T, F, B, R>,
) => Promise<{ readonly answer: R; readonly written: Written | null }>;

/**
 * A store's part, with no lock: every row of these kinds, **as they stood at one moment,** so a write's rows are all in it or none is.
 * `packages/store-tests` holds each store to it.
 *
 * SQLite reads in one transaction. The JSON store and Evolu read the rows, and once that has ended the ids alone: the same ids, and that's what
 * there was between the two, since rows are only added; more, and those rows are read; one gone, a write undone, and it's dropped; and either way the ids are read once more. The JSON store looks for a journal
 * between each two readings, at neither end. Not settled after `READINGS_BEFORE_THE_LOCK`, what's been added is read under the lock, by `AddedSince`.
 */
export type ReadTogether<S extends FactSchemas<S>> = <T extends FactType<S>>(
  kinds: readonly T[],
) => Promise<RowsRead<S, T>>;
export const READINGS_BEFORE_THE_LOCK = 3;

/** What `AddedSince` gives, saying which it is: read one row, have it undone and none come since, and both lists would be empty (cl-rv1/731#2). */
export type Since<S extends FactSchemas<S>, T extends FactType<S>> =
  | { readonly is: "added"; readonly rows: readonly StoredOf<S, T>[] }
  /** One of `known` is gone: every row of the kind there is, in place of what was read. */
  | { readonly is: "whole"; readonly rows: readonly StoredOf<S, T>[] };

/**
 * A store's part, asked under the lock: the rows of a kind whose ids aren't in `known`. By id and never by time, place or row number,
 * so a row imported with an old date is one, and a file compacted meanwhile changes nothing.
 *
 * SQLite asks for the ids alone, then those rows. **The JSON store replays a journal first,** so a stopped write's rows are among what's
 * decided by (cl-vk7/588#2), and reads its logs once in a hold: that reading is the hold's, used by its first write, and dropped by any
 * write or undo. Evolu asks as SQLite does, in each author's database.
 *
 * One of `known` that's no longer there, the version the same, was read and then undone, as where a disk fails at a write's last step. The kind's
 * read again, `whole`, and `decide` has that, never a row that's gone (cl-vk7/591#1).
 */
export type AddedSince<S extends FactSchemas<S>> = <T extends FactType<S>>(
  kind: T,
  known: ReadonlySet<FactId>,
) => Promise<Since<S, T>>;

/** The messages a poll or `sliks rx` marks, the one thing `decide` decides by what `before` found: those it showed that are `still` there, less any this agent has marked since, by a poll of its own beside it. */
export type MarksOf = (
  shown: readonly FactId[],
  still: ReadonlySet<FactId>,
  seen: readonly StoredOf<DalboFacts, "slikSeen">[],
  agent: Agent,
) => readonly FactId[];
