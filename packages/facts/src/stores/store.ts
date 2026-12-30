import {
  type FactId,
  type FactOf,
  type FactSchemas,
  type FactType,
  type StoredOf,
} from "#src/schema.ts";
import { fieldKindsOf } from "#src/fieldKinds.ts";
import {
  DEFAULT_LISTS,
  isKnown,
  listOfBrand,
  type RepoLists,
  ValueUnknown,
} from "#src/repoLists/repoLists.ts";
import type { FieldValue } from "#src/basics/fieldValue.ts";
import type { Agent } from "#src/sliceSchema.ts";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { rowAt, RowRefusedError } from "#src/basics/rowRefused.ts";
import { checkLabelled } from "#src/labelRules.ts";

const countSchema = counted("facts a write added, or found there", z.int().nonnegative());
type Count = Inferred<typeof countSchema>;

/**
 * What a write did: facts it added, and facts already there (by id), which it left alone; and the
 * ids of those it added, for a command's line on each to say which were new (slice-003a1,
 * implementation, chosen 4).
 */
export interface Written {
  readonly written: Count;
  readonly skipped: Count;
  readonly ids: ReadonlySet<FactId>;
}

/** What a write of `facts` did, from how many there were and the ids of those it added. */
export const writtenOf = (
  facts: Pick<readonly FactId[], "length">,
  ids: Iterable<FactId>,
): Written => {
  const added = new Set(ids);
  return { written: added.size, skipped: facts.length - added.size, ids: added };
};

/** A row with its id and author already: what `keep` takes (slice-003a2a, Design 2). */
export interface KeptOf<S extends FactSchemas<S>> {
  readonly id: FactId;
  readonly author: Agent;
  readonly fact: FactOf<S>;
}

/** Whether a fact is one its kind's schema takes, every field and no other. */
const takenBy = <S extends FactSchemas<S>>(schemas: S, fact: FactOf<S>): boolean => {
  const { type, ...fields } = fact;
  return schemas[type].safeParse(fields).success;
};

/** A fact's words each on the repo's list they come from; a stage of a command block's line is on any. */
const checkListed = <S extends FactSchemas<S>>(schemas: S, fact: FactOf<S>, lists: RepoLists) => {
  const { type, ...fields } = fact;
  for (const [field, kind] of fieldKindsOf(schemas[type])) {
    const list = kind.type === "string" ? listOfBrand(kind.brand) : undefined;
    const value = Object.entries<FieldValue>(fields).find(([name]) => name === field)?.[1];
    if (list !== undefined && typeof value === "string" && !isKnown(value, lists[list], list)) {
      throw new ValueUnknown({ field, value, list, known: lists[list] });
    }
  }
};

/**
 * Each fact checked by its kind's schema before a store writes it (slice-003a2a, V2): a field it
 * hasn't got, a value off its enum or of the wrong kind refused, the write with it; and each word
 * from one of the repo's lists on it, checked at write and never at read (V3), so a row written
 * with a word since taken off its list still reads. A `rowLabelled` is held to its label's `on`
 * and `because` (slice-012c, Design 7, B), at every write, an import's too.
 */
export const checkFacts = <S extends FactSchemas<S>>(
  schemas: S,
  facts: readonly FactOf<S>[],
  lists: RepoLists = DEFAULT_LISTS,
): void => {
  const refused = facts.find((fact) => !takenBy(schemas, fact));
  if (refused !== undefined) {
    const words = `a ${refused.type} this dalbo doesn't write: its kind's schema refuses it`;
    throw new RowRefusedError(words, rowAt(refused, null));
  }
  for (const fact of facts) {
    checkListed(schemas, fact, lists);
    checkLabelled(fact);
  }
};

/**
 * Each kept row checked by its kind's schema, and a `rowLabelled` by its label's `on` and `because`
 * (slice-012c, M5), so a store keeps only what it would write.
 */
export const checkKept = <S extends FactSchemas<S>>(
  schemas: S,
  rows: readonly KeptOf<S>[],
): void => {
  const refused = rows.find(({ fact }) => !takenBy(schemas, fact));
  if (refused !== undefined) {
    const { id, author, fact } = refused;
    const words = `${fact.type} ${id.slice(0, 8)} isn't a ${fact.type} this dalbo keeps`;
    throw new RowRefusedError(words, rowAt(fact, author));
  }
  for (const { fact } of rows) checkLabelled(fact);
};

/**
 * What a store promises of a write (slice-003a1, Design 3). `all-or-none`: a write it refuses keeps
 * none of its facts, even one refused partway, under `exclusive` or not; SQLite, Evolu and the
 * tests' memory store. `completable`: a write it refuses may be kept in part, and copying the facts
 * over completes it, as the refusal says; the pair (`devParityStore`), whose one gap is SQLite's
 * COMMIT failing after Evolu stored. A list while a write is under way gives what was there before
 * it or after, optimistically, waiting for nobody; but with SQLite beside another store it waits for
 * the write to end, since SQLite has committed nothing while the other has the facts, and a list can't
 * tell that from a real gap (slice-033).
 */
export type Batches = "all-or-none" | "completable";

/**
 * Where dalbo keeps its facts: the one interface every store supports (devalbo, 2026-12-05:
 * "ideally, there would be a store interface that both implementations would support"). SQLite and
 * Evolu implement it, the JSON store, two or three of them together, and the tests' store in memory;
 * one contract suite holds them all to it (shared-test/shared-store/factStoreContract.ts), each by its
 * own maker and, in dalbo-store-tests, as a command opens it. A store is opened with its schema, `S`, which types what
 * it writes and lists.
 *
 * - A fact's id comes from its content, so writing the same fact again, from any agent, adds
 *   nothing.
 * - A store writes as one author, or none; each fact keeps the author that wrote it.
 * - Facts are never changed or deleted.
 * - A write is one batch, as its store declares (`batches`, slice-003a1, Design 3).
 * - It's closed by `await using`, however what it's used for ends (slice-033).
 */
export interface FactStore<S extends FactSchemas<S>> extends AsyncDisposable {
  readonly batches: Batches;
  /** Writes facts happening now, each its id worked out, as the store's author. */
  readonly write: (facts: readonly FactOf<S>[]) => Promise<Written>;
  /**
   * Keeps rows that have an id and an author already, as given (slice-003a2a, Design 2): what
   * `facts copy` and `facts import` write, never a fact happening now. Each checked by its kind's
   * schema first; ids taken as given; a row whose id is held left alone; all or none, as `write`.
   * SQLite keeps any author's; Evolu refuses a row that isn't its own author's.
   */
  readonly keep: (rows: readonly KeptOf<S>[]) => Promise<Written>;
  /** Every fact of a type, in no particular order, parsed by its schema. */
  readonly list: <T extends FactType<S>>(type: T) => Promise<readonly StoredOf<S, T>[]>;
  /**
   * Runs `body` with every other writer held off, so what it reads is still so when it writes (the
   * next slice id, and the write that takes it). SQLite locks its file; Evolu and the JSON store take
   * the store folder's lock. A write within it is still all or none, and a write refused leaves the
   * others (slice-003a1, Design 3). A body that throws after a write: SQLite undoes what it wrote; the
   * JSON store and Evolu keep it; so with SQLite beside another they differ, till they're copied.
   */
  readonly exclusive: <R>(body: () => Promise<R>) => Promise<R>;
}

/** The two ways a row is written. */
export type WritesOnly<S extends FactSchemas<S>> = Pick<FactStore<S>, "write" | "keep">;

/** A store closed by `await using`: `close` goes, the rest is as it is. */
export type DisposableStore<S extends FactSchemas<S>> = Omit<FactStore<S>, "close"> &
  AsyncDisposable;
