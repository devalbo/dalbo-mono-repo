import type { FactId, FactOf, FactSchemas } from "#src/schema.ts";
import { CommitFailed } from "#src/stores/commitFailed.ts";
import type { KeptOf, Written } from "#src/stores/store.ts";
import { Counter, type Times } from "#shared-test/locks/counter.ts";
import type { MemoryStore, Row } from "./memoryStore.ts";

/** The store in memory with its writes held and undone, and a COMMIT that can fail. */

/** A memory store whose writes can be held and undone, as the pair and the trio take one: SQLite's shape, and not its type. */
export interface HeldInMemory<S extends FactSchemas<S>> extends MemoryStore<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], then: () => Promise<void>) => Promise<Written>;
  readonly keepHeld: (rows: readonly KeptOf<S>[], then: () => Promise<void>) => Promise<Written>;
  readonly rewrite: (gone: readonly FactId[], rows: readonly KeptOf<S>[]) => Promise<void>;
}

/** The rows of these ids taken away, as a write undone. */
const undoIn = <S extends FactSchemas<S>>(
  rows: Map<FactId, Row<S>>,
  ids: Iterable<FactId>,
): void => {
  for (const id of ids) {
    rows.delete(id);
  }
};

/** The ids written in the running `exclusive` body, for its COMMIT to undo; null outside one. */
class InBody {
  #ids: Set<FactId> | null = null;

  /** Adds `ids` to the running body's: false where there's none. */
  add(ids: ReadonlySet<FactId>): boolean {
    for (const id of ids) this.#ids?.add(id);
    return this.#ids !== null;
  }

  /** `body` run as an `exclusive` one, given the ids written in it. */
  async during<R>(body: (written: ReadonlySet<FactId>) => Promise<R>): Promise<R> {
    const written = new Set<FactId>();
    this.#ids = written;
    try {
      return await body(written);
    } finally {
      this.#ids = null;
    }
  }
}

/** What a held write needs beside the store. */
interface Holding<S extends FactSchemas<S>> {
  readonly rows: Map<FactId, Row<S>>;
  readonly inBody: InBody;
  readonly failingCommit: () => boolean;
}

/** A COMMIT that fails as on a full disk: what was written undone, and why. */
const commitFailedIn = <S extends FactSchemas<S>>(
  rows: Map<FactId, Row<S>>,
  ids: Iterable<FactId>,
): CommitFailed => {
  undoIn(rows, ids);
  return new CommitFailed(new Error("disk full"));
};

/**
 * A write or a keep held: undone when what it waits on throws; then its ids added to the running
 * exclusive body's, or, outside one, its COMMIT failed while `failingCommit` says so.
 */
const heldBy =
  <S extends FactSchemas<S>>({ rows, inBody, failingCommit }: Holding<S>) =>
  async (run: () => Promise<Written>, then: () => Promise<void>): Promise<Written> => {
    const written = await run();
    try {
      await then();
    } catch (error) {
      undoIn(rows, written.ids);
      throw error;
    }
    if (!inBody.add(written.ids) && failingCommit()) throw commitFailedIn(rows, written.ids);
    return written;
  };

/** An `exclusive` body run, then its COMMIT, which undoes what the body wrote when it fails. */
const committing =
  <S extends FactSchemas<S>, R>(
    { rows, inBody, failingCommit }: Holding<S>,
    body: () => Promise<R>,
  ) =>
  (): Promise<R> =>
    inBody.during(async (written) => {
      const result = await body();
      if (failingCommit()) throw commitFailedIn(rows, written);
      return result;
    });

/**
 * A memory store as the pair takes SQLite (slice-003a1, implementation, chosen 2): its held write
 * undone when what it waits on throws. While `failingCommit` says so, its COMMIT fails as a full disk makes
 * it, what it wrote undone and `CommitFailed` thrown: at the end of `exclusive`, after the body,
 * for what the body wrote; outside it, after each held write.
 */
export const heldOver = <S extends FactSchemas<S>>(
  store: MemoryStore<S>,
  rows: Map<FactId, Row<S>>,
  failingCommit: () => boolean = () => false,
): HeldInMemory<S> => {
  const holding = { rows, inBody: new InBody(), failingCommit };
  const held = heldBy(holding);
  const writeHeld: HeldInMemory<S>["writeHeld"] = (facts, then) =>
    held(() => store.write(facts), then);
  const keepHeld: HeldInMemory<S>["keepHeld"] = (kept, then) => held(() => store.keep(kept), then);
  return {
    ...store,
    write: (facts) => writeHeld(facts, () => Promise.resolve()),
    writeHeld,
    keep: (kept) => keepHeld(kept, () => Promise.resolve()),
    keepHeld,
    rewrite: async (gone, kept) => {
      undoIn(rows, gone);
      await store.keep(kept);
    },
    exclusive: (body) => store.exclusive(committing(holding, body)),
  };
};

/** Whether SQLite's COMMIT fails, asked at each: `times` times when that's given, then taken. */
export const commitFailing = (failing: boolean, times?: Times): (() => boolean) => {
  const asked = new Counter();
  return () => {
    const nth = asked.next();
    return failing && (times === undefined || nth <= times);
  };
};
