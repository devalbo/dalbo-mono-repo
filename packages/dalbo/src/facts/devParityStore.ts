import {
  type FactId,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type StoredOf,
} from "./schema.ts";
import type { Agent } from "./sliceSchema.ts";
import { CommitFailed } from "./commitFailed.ts";
import type { SqliteStore } from "./sqliteStore.ts";
import type { FactStore, Written } from "./store.ts";
import { ValueUnknown } from "./kinds/lists.ts";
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
  /** SQLite, which holds its write open while Evolu writes (`writeHeld`). */
  readonly sqlite: SqliteStore<S>;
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

/**
 * What SQLite threw under the hold, as the pair says it: a word off the repo's list as it is, the
 * writer's to put right, before either store was asked (slice-003a2a, V3); Evolu's refusal as it is (SQLite's write
 * undone, so nothing is held); SQLite's COMMIT failing after Evolu stored, held by Evolu, so copying
 * completes it; anything else SQLite's, nothing held (slice-003a1, implementation, chosen 3).
 */
const heldError = (thrown: unknown, evoluStored: boolean): unknown => {
  if (thrown instanceof ValueUnknown) return thrown;
  if (thrown instanceof CommitFailed && evoluStored) {
    return new StoreWriteError("sqlite", thrown.cause, "evolu");
  }
  return thrown instanceof StoreWriteError ? thrown : new StoreWriteError("sqlite", thrown);
};

/**
 * SQLite's write or keep, held open while Evolu's runs, kept once Evolu has stored, `stored` told
 * then; Evolu refusing undoes SQLite's.
 */
const heldWhile =
  (stored: () => void) =>
  async (
    inSqlite: (then: () => Promise<void>) => Promise<Written>,
    inEvolu: () => Promise<Written>,
  ): Promise<Written> => {
    let evoluStored = false;
    try {
      return await inSqlite(async () => {
        try {
          await inEvolu();
        } catch (thrown) {
          throw new StoreWriteError("evolu", thrown);
        }
        evoluStored = true;
        stored();
      });
    } catch (thrown) {
      throw heldError(thrown, evoluStored);
    }
  };

/**
 * The store contract kept by calling each store that keeps it (devalbo, 2026-12-07: "for now, we
 * should have an implementation of the contract that calls each DB implementation of the
 * contract"; "store contract implementation should be called DevParityStore, since it contains
 * links into each"). A write goes to SQLite, held open while the author's own Evolu database
 * writes, and kept once Evolu has stored: Evolu refusing undoes SQLite's, so nothing is written
 * (slice-003a1, Design 3). The one gap: SQLite's COMMIT failing after Evolu stored, thrown as a
 * `StoreWriteError` held by Evolu, which copying completes; so it's `completable`. Its lock is
 * SQLite's, and the COMMIT every command makes is the end of `exclusive`, after the body: whether a
 * write in it reached Evolu is kept (`evoluStored`) to say that gap there too. A list reads SQLite
 * and every author's Evolu database ("c, compare every author's evolu db"), and gives SQLite's
 * facts when they agree, or throws `StoreParityError` naming each gap. It closes the others, then
 * the author's own, then SQLite, the reverse of opening.
 */
export const devParityStore = <S extends FactSchemas<S>>(parts: ParityParts<S>): FactStore<S> => {
  const { sqlite, own, others } = parts;
  const evolus = [own, ...others];
  // Whether a write in the running exclusive body reached Evolu: one body at a time, a command
  // opening one store.
  let evoluStored = false;
  const heldBy = heldWhile(() => {
    evoluStored = true;
  });
  return {
    batches: "completable",
    write: (facts) =>
      heldBy(
        (then) => sqlite.writeHeld(facts, then),
        () => own.write(facts),
      ),
    keep: (rows) =>
      heldBy(
        (then) => sqlite.keepHeld(rows, then),
        () => own.keep(rows),
      ),
    list: async (type) => {
      const fromSqlite = await sqlite.list(type);
      const everyEvolu = (await Promise.all(evolus.map((store) => store.list(type)))).flat();
      const gaps = gapsIn(type, fromSqlite, everyEvolu);
      if (gaps.length > 0) {
        throw new StoreParityError(gaps);
      }
      return fromSqlite;
    },
    exclusive: async (body) => {
      evoluStored = false;
      try {
        return await sqlite.exclusive(body);
      } catch (thrown) {
        throw thrown instanceof CommitFailed ? heldError(thrown, evoluStored) : thrown;
      }
    },
    close: async () => {
      for (const store of evolus.toReversed()) {
        await store.close();
      }
      await sqlite.close();
    },
  };
};
