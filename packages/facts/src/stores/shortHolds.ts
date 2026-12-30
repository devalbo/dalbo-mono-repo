import type { FactId, FactOf, FactSchemas, FactType } from "#src/schema.ts";
import type { Timestamp } from "#src/kinds/brands.ts";
import { broughtUp, type Readings, type RowsRead } from "#src/stores/readings.ts";
import type { FactStore, Written } from "#src/stores/store.ts";

/**
 * A command's two calls (slice-033c, Design 5): it reads with no lock, and has it only to decide and write. Every kind of store's, made of
 * what each does its own way (readings.ts), its lock and its write.
 */

/**
 * When the reading begins. `now`; or, for a look that tells what's new by its time, once a write that was under way has ended: a row's
 * time is taken under the lock, so one timed before the look began is then there to be read (cl-rp1/666#3). It waits as any waiter does,
 * and holds nobody up: it finds the lock free and lets it go at once.
 */
export type ReadingBegins = "now" | "after-the-write-under-way";

/** What's read, and when: the same for a command that only reads and one that then writes. */
export interface Reading<S extends FactSchemas<S>, T extends FactType<S>, F> {
  readonly begins: ReadingBegins;
  /** What has to be read before the rows: the boxes' files, listed first since a file is written after its row, and the pending runs. */
  readonly first: () => Promise<F>;
  /** Every kind the command reads, in either half. */
  readonly kinds: readonly T[];
}

/** What was read: the rows, and what came before them. */
export interface HasRead<S extends FactSchemas<S>, T extends FactType<S>, F> {
  readonly rows: RowsRead<S, T>;
  readonly first: F;
}

/** For a command that only reads: it has no way to write. */
export type ReadsOnly<S extends FactSchemas<S>> = <T extends FactType<S>, F>(
  reading: Reading<S, T, F>,
) => Promise<HasRead<S, T, F>>;

/** What was worked out before the lock: that there's something to write, or that the command is done, and the lock is never taken. */
export type Before<B, R> =
  | { readonly is: "hold"; readonly found: B }
  | { readonly is: "done"; readonly answer: R };

/** What to write, in one write, all or none, and the command's answer; `facts` null where it found nothing to write, or refuses. */
export interface Decided<S extends FactSchemas<S>, R> {
  readonly facts: readonly [FactOf<S>, ...(readonly FactOf<S>[])] | null;
  readonly answer: R;
}

/** What's decided by besides the rows: when, what was read before them, and what `before` found. */
export interface DecidedBy<F, B> {
  readonly at: Timestamp;
  readonly first: F;
  readonly found: B;
}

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
   * Under the lock: what to write, and the store writes it. `rows` are those `before` had and every one added since; `at` is taken once the
   * lock is had, so rows' times go in the order they're written. **It decides all of it again by these rows.** It asks no file and no git,
   * and prints nothing; what those said comes from `before`.
   */
  readonly decide: (rows: RowsRead<S, T>, by: DecidedBy<F, B>) => Promise<Decided<S, R>>;
}

/** The one call a command that writes does it by: read together, then the lock, what's new, decided, written, let go. `written` is null where nothing was. */
export type ReadsThenWrites<S extends FactSchemas<S>> = <T extends FactType<S>, F, B, R>(
  command: ReadThenWrite<S, T, F, B, R>,
) => Promise<{ readonly answer: R; readonly written: Written | null }>;

/** What a store gives a command to read by, and to write by. */
export interface ShortHolds<S extends FactSchemas<S>> {
  readonly readOnly: ReadsOnly<S>;
  readonly readThenWrite: ReadsThenWrites<S>;
}

/** A store's hold and write of its own, which a command never sees: the two calls make them for it. */
export type HoldAndWrite<S extends FactSchemas<S>> = Pick<FactStore<S>, "exclusive" | "write">;

/** The two calls over a store's own parts; `now`, the time a row's written with. */
export const shortHoldsOver = <S extends FactSchemas<S>>(
  store: HoldAndWrite<S> & Readings<S>,
  now: () => Timestamp,
): ShortHolds<S> => {
  const readOnly: ReadsOnly<S> = async ({ begins, first, kinds }) => {
    if (begins === "after-the-write-under-way") await store.writeUnderWayEnds();
    const had = await first();
    const rows = await store.readTogether(kinds);
    return { first: had, rows };
  };
  return {
    readOnly,
    readThenWrite: async (command) => {
      const { rows, first } = await readOnly(command);
      const next = await command.before(rows, first);
      if (next.is === "done") return { answer: next.answer, written: null };
      return store.exclusive(async () => {
        const at = now();
        const all = await broughtUp(command.kinds, rows, store.addedSince);
        const { facts, answer } = await command.decide(all, { at, first, found: next.found });
        if (facts === null) return { answer, written: null };
        const written = await store.write(facts);
        return { answer, written };
      });
    },
  };
};

/**
 * Which messages a poll or `sliks rx` marks: those it showed that are `still` there, less any the agent has marked since, by a poll of its
 * own beside it. The one thing a `decide` decides by what `before` found.
 */
export const marksOf = (
  shown: readonly FactId[],
  still: ReadonlySet<FactId>,
  seen: ReadonlySet<FactId>,
): readonly FactId[] => shown.filter((id) => still.has(id) && !seen.has(id));
