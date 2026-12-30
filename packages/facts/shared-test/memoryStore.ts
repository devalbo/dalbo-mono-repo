import {
  type FactId,
  type FactOf,
  type FactSchemas,
  type FactType,
  parseStored,
} from "#src/schema.ts";
import { DEFAULT_LISTS, type RepoLists } from "#src/repoLists/repoLists.ts";
import { type Agent } from "#src/sliceSchema.ts";
import { factId, withIds } from "#src/factId.ts";
import {
  addedSinceIn,
  type AskedById,
  type Look,
  type Readings,
  readTogetherOver,
} from "#src/stores/readings.ts";
import {
  checkFacts,
  checkKept,
  type FactStore,
  type KeptOf,
  type Written,
  writtenOf,
} from "#src/stores/store.ts";

/** A fact a memory store holds, and who wrote it. */
export interface Row<S extends FactSchemas<S>> {
  readonly fact: FactOf<S>;
  readonly author: Agent | null;
}

/** A store in memory: asked by id, and read at one moment, as each real one is (slice-033c). */
export interface MemoryStore<S extends FactSchemas<S>>
  extends FactStore<S>, Look<S>, Readings<S>, AskedById<S> {}

/** Each rows map's lock: the end of the last exclusive body queued on it. */
const locks = new WeakMap<WeakKey, Promise<null>>();

/** How a memory store is opened, beyond its rows. */
export interface MemoryOptions {
  /**
   * The fact types it refuses, read at each write, every fact checked before any is kept, as an
   * all-or-none store refuses (slice-003a1, implementation, chosen 7); none unless given.
   */
  readonly refusing?: ReadonlySet<PropertyKey>;
  /** The repo's lists, checked at write alone; dalbo's defaults unless given. */
  readonly lists?: RepoLists;
  /** Keeps only its own author's rows, as an Evolu database does; any author's, as SQLite, unless. */
  readonly ownRowsOnly?: boolean;
}

/** The rows in memory, and the kinds they're of. */
interface InMemory<S extends FactSchemas<S>> {
  readonly facts: S;
  readonly rows: Map<FactId, Row<S>>;
}

/**
 * Rows kept as given, each refused as `refusing` says or by its kind's schema, all or none; each id
 * once, a row whose id is held left alone.
 */
const keepIn = <S extends FactSchemas<S>>(
  { facts, rows }: InMemory<S>,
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

/** What's in memory of a kind, by id. */
const lookIn = <S extends FactSchemas<S>>(facts: S, rows: Map<FactId, Row<S>>): Look<S> => {
  const of = (kind: FactType<S>) => [...rows].filter(([, row]) => row.fact.type === kind);
  const stored = <T extends FactType<S>>(kind: T, some: ReturnType<typeof of>) =>
    some.map(([id, { fact, author }]) => {
      const { type: _type, ...fields } = fact;
      return parseStored(facts[kind], { ...fields, id, author });
    });
  return {
    list: (kind) => Promise.resolve(stored(kind, of(kind))),
    idsOf: (kind) => Promise.resolve(new Set(of(kind).map(([id]) => id))),
    rowsOf: (kind, ids) =>
      Promise.resolve(
        stored(
          kind,
          of(kind).filter(([id]) => ids.has(id)),
        ),
      ),
  };
};

/** `body` once every other's on the same rows has ended. */
const inTurn = <S extends FactSchemas<S>, R>(
  rows: Map<FactId, Row<S>>,
  body: () => Promise<R>,
): Promise<R> => {
  const turn = (locks.get(rows) ?? Promise.resolve()).then(body);
  locks.set(
    rows,
    turn.then(
      () => null,
      () => null,
    ),
  );
  return turn;
};

/** What a memory store's write needs besides its rows. */
interface Writing {
  readonly lists: RepoLists | undefined;
  readonly author: Agent | null;
  readonly refusing: ReadonlySet<PropertyKey>;
}

/** Facts written as `author`'s, each refused as `refusing` says or by its kind's schema, all or none. */
const writeIn = async <S extends FactSchemas<S>>(
  { facts, rows }: InMemory<S>,
  written: readonly FactOf<S>[],
  { author, refusing, lists }: Writing,
): Promise<Written> => {
  const refused = written.find((fact) => refusing.has(fact.type));
  if (refused !== undefined) {
    throw new Error(`${refused.type} refused by the test`);
  }
  checkFacts(facts, written, lists ?? DEFAULT_LISTS);
  const named = await withIds(written, author, factId);
  const fresh = [...named].filter(([id]) => !rows.has(id));
  for (const [id, fact] of fresh) {
    rows.set(id, { fact, author });
  }
  return writtenOf(
    written,
    fresh.map(([id]) => id),
  );
};

/** A FactStore in memory, over rows shared by everything opened on the same `rows`. */
export const memoryStore = <S extends FactSchemas<S>>(
  memory: InMemory<S>,
  author: Agent | null,
  { refusing = new Set(), ownRowsOnly = false, lists }: MemoryOptions,
): MemoryStore<S> => {
  const { facts, rows } = memory;
  const look = lookIn(facts, rows);
  return {
    batches: "all-or-none",
    exclusive: (body) => inTurn(rows, body),
    write: (written) => writeIn(memory, written, { author, refusing, lists }),
    keep: (kept) =>
      Promise.resolve().then(() =>
        keepIn(memory, kept, (by, type) => refusing.has(type) || (ownRowsOnly && by !== author)),
      ),
    ...look,
    everyRowOf: look.rowsOf,
    readTogether: readTogetherOver({
      look: () => Promise.resolve(look),
      halfWritten: () => Promise.resolve(false),
      underTheLock: (body) => inTurn(rows, () => body(look)),
    }),
    addedSince: addedSinceIn(look),
    writeUnderWayEnds: () => inTurn(rows, () => Promise.resolve()),
    [Symbol.asyncDispose]: () => Promise.resolve(),
  };
};
