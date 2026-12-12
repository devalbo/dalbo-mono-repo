import {
  type FactId,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type StoredOf,
} from "./schema.ts";
import type { Agent } from "./sliceSchema.ts";
import type { FactStore } from "./store.ts";
import { type MissingFrom, StoreWriteError } from "./storeWriteError.ts";

/**
 * A fact one side holds and the other doesn't: its type, id and author, its fields as stored, and
 * where it isn't.
 */
export interface ParityGap {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: Readonly<Record<string, unknown>>;
  /** Where it's missing; `neither` when both hold it, under different authors. */
  readonly missingFrom: MissingFrom | "neither";
  /** Evolu's author, when `neither`. */
  readonly evoluAuthor?: Agent | null;
}

/** The stores don't hold the same facts: thrown by a list, every gap named (slice-002a2, Design 1). */
export class StoreParityError extends Error {
  readonly gaps: readonly ParityGap[];

  constructor(gaps: readonly ParityGap[]) {
    super(`the stores differ: ${String(gaps.length)} facts held by one and not the other`);
    this.name = "StoreParityError";
    this.gaps = gaps;
  }
}

/** The stores `DevParityStore` holds: SQLite, the author's own Evolu database, every other's. */
export interface ParityParts<S extends FactSchemas<S>> {
  readonly sqlite: FactStore<S>;
  readonly own: FactStore<S>;
  readonly others: readonly FactStore<S>[];
}

/**
 * The gaps between SQLite's facts of a type and the Evolu databases' together: a fact one holds and
 * the other doesn't, by id; and one both hold under different authors (cl-rp1's finding 8 on
 * slice-002a; devalbo: "let's compare for now, but be aware that verification with ID would be nice
 * to have"), `neither`, its `evoluAuthor` Evolu's: SQLite's author none of those Evolu holds it
 * under, since a fact two authors wrote is kept once in SQLite and in each of their databases.
 */
const gapsIn = <S extends FactSchemas<S>, T extends FactType<S>>(
  type: T,
  sqlite: readonly StoredOf<S, T>[],
  evolu: readonly StoredOf<S, T>[],
): readonly ParityGap[] => {
  const ids = (rows: readonly StoredOf<S, T>[]): ReadonlySet<FactId> =>
    new Set(rows.map((row) => row.id));
  const [inSqlite, inEvolu] = [ids(sqlite), ids(evolu)];
  const name = factTypeNameSchema.parse(type);
  const gap = (fact: StoredOf<S, T>, missingFrom: MissingFrom | "neither"): ParityGap => ({
    type: name,
    id: fact.id,
    author: fact.author,
    fact,
    missingFrom,
  });
  // Each id's authors across the Evolu databases: one fact two authors wrote is held under each.
  const evoluAuthors = new Map<FactId, (Agent | null)[]>();
  for (const row of evolu) {
    evoluAuthors.set(row.id, [...(evoluAuthors.get(row.id) ?? []), row.author]);
  }
  const onlyEvolu = new Map(
    evolu.filter((row) => !inSqlite.has(row.id)).map((row) => [row.id, row]),
  );
  return [
    ...sqlite.filter((row) => !inEvolu.has(row.id)).map((row) => gap(row, "evolu")),
    ...[...onlyEvolu.values()].map((row) => gap(row, "sqlite")),
    ...sqlite.flatMap((row) => {
      const theirs = evoluAuthors.get(row.id) ?? [row.author];
      return theirs.includes(row.author)
        ? []
        : [{ ...gap(row, "neither"), evoluAuthor: theirs[0] ?? null }];
    }),
  ];
};

/** A store's write, its failure saying which store it was. */
const saying = <T>(store: MissingFrom, writing: Promise<T>): Promise<T> =>
  writing.catch((thrown: unknown) => {
    throw new StoreWriteError(store, thrown);
  });

/**
 * The store contract kept by calling each store that keeps it (devalbo, 2026-12-07: "for now, we
 * should have an implementation of the contract that calls each DB implementation of the
 * contract"; "store contract implementation should be called DevParityStore, since it contains
 * links into each"). A write goes to SQLite, then the author's own Evolu database; a list reads
 * SQLite and every author's Evolu database ("c, compare every author's evolu db"), and gives
 * SQLite's facts when they agree, or throws `StoreParityError` naming each gap. Its lock is
 * SQLite's; it closes the others, then the author's own, then SQLite, the reverse of opening.
 */
export const devParityStore = <S extends FactSchemas<S>>(parts: ParityParts<S>): FactStore<S> => {
  const { sqlite, own, others } = parts;
  const evolus = [own, ...others];
  return {
    // SQLite's COMMIT can fail after Evolu stored the facts: copying them over completes it.
    batches: "completable",
    write: async (facts) => {
      const written = await saying("sqlite", sqlite.write(facts));
      await saying("evolu", own.write(facts));
      return written;
    },
    list: async (type) => {
      const fromSqlite = await sqlite.list(type);
      const everyEvolu = (await Promise.all(evolus.map((store) => store.list(type)))).flat();
      const gaps = gapsIn(type, fromSqlite, everyEvolu);
      if (gaps.length > 0) {
        throw new StoreParityError(gaps);
      }
      return fromSqlite;
    },
    exclusive: (body) => sqlite.exclusive(body),
    close: async () => {
      for (const store of evolus.toReversed()) {
        await store.close();
      }
      await sqlite.close();
    },
  };
};
