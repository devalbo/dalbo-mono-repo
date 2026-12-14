import type { FactId, FactOf, FactSchemas } from "../../src/facts/schema.ts";
import { parseStored } from "../../src/facts/schema.ts";
import { CommitFailed } from "../../src/facts/commitFailed.ts";
import type { Agent } from "../../src/facts/sliceSchema.ts";
import type { SqliteStore } from "../../src/facts/sqliteStore.ts";
import { withIds } from "../../src/facts/factId.ts";
import { type FactStore, writtenOf } from "../../src/facts/store.ts";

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
}

/** A FactStore in memory, over rows shared by everything opened on the same `rows`. */
export const memoryStore = <S extends FactSchemas<S>>(
  facts: S,
  rows: Map<FactId, Row<S>>,
  author: Agent | null,
  { refusing = new Set() }: MemoryOptions = {},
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
    const fresh = [...(await withIds(written))].filter(([id]) => !rows.has(id));
    for (const [id, fact] of fresh) {
      rows.set(id, { fact, author });
    }
    return writtenOf(
      written,
      fresh.map(([id]) => id),
    );
  },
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
  close: () => Promise.resolve(),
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
  const writeHeld: SqliteStore<S>["writeHeld"] = async (facts, then) => {
    const written = await store.write(facts);
    try {
      await then();
    } catch (error) {
      undoIn(rows, written.ids);
      throw error;
    }
    if (inBody !== null) {
      for (const id of written.ids) {
        inBody.add(id);
      }
    } else if (failingCommit()) {
      throw failed(written.ids);
    }
    return written;
  };
  return {
    ...store,
    write: (facts) => writeHeld(facts, () => Promise.resolve()),
    writeHeld,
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
