import type { DalboFacts, FactId, FactOf, FactSchemas, FactType } from "../../src/facts/schema.ts";
import type { RepoLists } from "../../src/facts/kinds/lists.ts";
import { parseStored } from "../../src/facts/schema.ts";
import { CommitFailed } from "../../src/facts/commitFailed.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import type { SqliteStore } from "../../src/facts/sqliteStore.ts";
import { withIds } from "../../src/facts/factId.ts";
import {
  checkFacts,
  checkKept,
  type FactStore,
  type KeptOf,
  type Written,
  writtenOf,
} from "../../src/facts/store.ts";
import type { OtherAuthors } from "../../src/facts/storeHolding.contract.ts";

/** A fact a memory store holds, and who wrote it. */
export interface Row<S extends FactSchemas<S>> {
  readonly fact: FactOf<S>;
  readonly author: Agent | null;
}

/** Each rows map's lock: the end of the last exclusive body queued on it. */
const locks = new WeakMap<object, Promise<unknown>>();

/** How a memory store is opened, beyond its rows. */
export interface MemoryOptions {
  /**
   * The fact types it refuses, read at each write, every fact checked before any is kept, as an
   * all-or-none store refuses (slice-003a1, implementation, chosen 7); none unless given.
   */
  readonly refusing?: ReadonlySet<string>;
  /** The repo's lists, checked at write alone; dalbo's defaults unless given. */
  readonly lists?: RepoLists;
  /** Keeps only its own author's rows, as an Evolu database does; any author's, as SQLite, unless. */
  readonly ownRowsOnly?: boolean;
}

/**
 * Rows kept as given, each refused as `refusing` says or by its kind's schema, all or none; each id
 * once, a row whose id is held left alone.
 */
const keepIn = <S extends FactSchemas<S>>(
  facts: S,
  rows: Map<FactId, Row<S>>,
  kept: readonly KeptOf<S>[],
  refusing: (by: Agent, type: FactType<S>) => boolean,
): Written => {
  const refused = kept.find(({ fact, author: by }) => refusing(by, fact.type));
  if (refused !== undefined) {
    throw new Error(`${refused.fact.type} ${refused.id} refused by the test`);
  }
  checkKept(facts, kept);
  const fresh = kept.filter(
    ({ id }, at) => !rows.has(id) && kept.findIndex((row) => row.id === id) === at,
  );
  for (const { id, fact, author: by } of fresh) {
    rows.set(id, { fact, author: by });
  }
  return writtenOf(
    kept,
    fresh.map(({ id }) => id),
  );
};

/** A FactStore in memory, over rows shared by everything opened on the same `rows`. */
export const memoryStore = <S extends FactSchemas<S>>(
  facts: S,
  rows: Map<FactId, Row<S>>,
  author: Agent | null,
  { refusing = new Set(), ownRowsOnly = false, lists }: MemoryOptions = {},
): FactStore<S> => ({
  batches: "all-or-none",
  exclusive: (body) => {
    const turn = (locks.get(rows) ?? Promise.resolve()).then(body);
    locks.set(
      rows,
      turn.then(
        () => null,
        () => null,
      ),
    );
    return turn;
  },
  write: async (written) => {
    const refused = written.find((fact) => refusing.has(fact.type));
    if (refused !== undefined) {
      throw new Error(`${refused.type} refused by the test`);
    }
    checkFacts(facts, written, lists);
    const fresh = [...(await withIds(written, author))].filter(([id]) => !rows.has(id));
    for (const [id, fact] of fresh) {
      rows.set(id, { fact, author });
    }
    return writtenOf(
      written,
      fresh.map(([id]) => id),
    );
  },
  keep: (kept) =>
    Promise.resolve().then(() =>
      keepIn(facts, rows, kept, (by, type) => refusing.has(type) || (ownRowsOnly && by !== author)),
    ),
  list: (type) => {
    return Promise.resolve(
      [...rows]
        .filter(([, row]) => row.fact.type === type)
        .map(([id, { fact, author: by }]) => {
          const { type: _type, ...fields } = fact;
          return parseStored(facts[type], { ...fields, id, author: by });
        }),
    );
  },
  [Symbol.asyncDispose]: () => Promise.resolve(),
});

/** The rows of these ids taken away, as a write undone. */
const undoIn = <S extends FactSchemas<S>>(
  rows: Map<FactId, Row<S>>,
  ids: Iterable<FactId>,
): void => {
  for (const id of ids) {
    rows.delete(id);
  }
};

/**
 * A write or a keep held: undone when what it waits on throws; then its ids added to the running
 * exclusive body's, or, outside one, its COMMIT failed while `failingCommit` says so.
 */
const heldBy =
  <S extends FactSchemas<S>>(
    rows: Map<FactId, Row<S>>,
    body: () => Set<FactId> | null,
    failingCommit: () => boolean,
    failed: (ids: Iterable<FactId>) => CommitFailed,
  ) =>
  async (run: () => Promise<Written>, then: () => Promise<void>): Promise<Written> => {
    const written = await run();
    try {
      await then();
    } catch (error) {
      undoIn(rows, written.ids);
      throw error;
    }
    const inBody = body();
    if (inBody !== null) {
      for (const id of written.ids) {
        inBody.add(id);
      }
    } else if (failingCommit()) {
      throw failed(written.ids);
    }
    return written;
  };

/**
 * A memory store as the pair takes SQLite (slice-003a1, implementation, chosen 2): its held write
 * undone when what it waits on throws. While `failingCommit` says so, its COMMIT fails as a full disk makes
 * it, what it wrote undone and `CommitFailed` thrown: at the end of `exclusive`, after the body,
 * for what the body wrote; outside it, after each held write.
 */
export const heldOver = <S extends FactSchemas<S>>(
  store: FactStore<S>,
  rows: Map<FactId, Row<S>>,
  failingCommit: () => boolean = () => false,
): SqliteStore<S> => {
  const failed = (ids: Iterable<FactId>): CommitFailed => {
    undoIn(rows, ids);
    return new CommitFailed(new Error("disk full"));
  };
  // The ids written in the running exclusive body, for its COMMIT to undo; null outside one.
  let inBody: Set<FactId> | null = null;
  const held = heldBy(rows, () => inBody, failingCommit, failed);
  const writeHeld: SqliteStore<S>["writeHeld"] = (facts, then) =>
    held(() => store.write(facts), then);
  const keepHeld: SqliteStore<S>["keepHeld"] = (kept, then) => held(() => store.keep(kept), then);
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
    exclusive: (body) =>
      store.exclusive(async () => {
        const written = new Set<FactId>();
        inBody = written;
        try {
          const result = await body();
          if (failingCommit()) {
            throw failed(written);
          }
          return result;
        } finally {
          inBody = null;
        }
      }),
  };
};

/** Whether SQLite's COMMIT fails, asked at each: `times` times when that's given, then taken. */
export const commitFailing = (failing: boolean, times?: number): (() => boolean) => {
  let asked = 0;
  return () => {
    asked += 1;
    return failing && (times === undefined || asked <= times);
  };
};

/** Other authors' databases, each given once, named by where it is: `author-0`, `author-1`. */
export const othersOf = (stores: readonly FactStore<DalboFacts>[]): OtherAuthors => {
  const named = new Map(
    stores.map((store, at) => [agentSchema.parse(`author-${String(at)}`), store]),
  );
  return {
    now: () => Promise.resolve([...named.keys()]),
    opened: (author) => {
      const store = named.get(author);
      return store === undefined
        ? Promise.reject(new Error(`no database of ${author}'s`))
        : Promise.resolve({ ...store, [Symbol.asyncDispose]: () => store[Symbol.asyncDispose]() });
    },
  };
};
