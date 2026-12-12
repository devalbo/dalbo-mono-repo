import { createIdFromString } from "@evolu/common";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type FactId,
  factIdSchema,
  type FactOf,
  type FactSchemas,
  type FactType,
  type StoredOf,
} from "./schema.ts";

/**
 * What a write did: facts it added, and facts already there (by id), which it left alone; and the
 * ids of those it added, for a command's line on each to say which were new (slice-003a1,
 * implementation, chosen 4).
 */
export interface Written {
  readonly written: number;
  readonly skipped: number;
  readonly ids: ReadonlySet<FactId>;
}

/** What a write of `facts` did, from the ids of those it added. */
export const writtenOf = (facts: readonly unknown[], ids: Iterable<FactId>): Written => {
  const added = new Set(ids);
  return { written: added.size, skipped: facts.length - added.size, ids: added };
};

/**
 * What a store promises of a write (slice-003a1, Design 3). `all-or-none`: a write it refuses keeps
 * none of its facts, even one refused partway, under `exclusive` or not; SQLite, Evolu and the
 * tests' memory store. `completable`: a write it refuses may be kept in part, and copying the facts
 * over completes it, as the refusal says; the pair (`devParityStore`), whose one gap is SQLite's
 * COMMIT failing after Evolu stored. A reader that lists while a write is under way may see it
 * before it's kept (optimistic); none waits for another's write to end.
 */
export type Batches = "all-or-none" | "completable";

/**
 * Where dalbo keeps its facts: the one interface every store supports (devalbo, 2026-12-05:
 * "ideally, there would be a store interface that both implementations would support"). SQLite and
 * Evolu implement it, and so does the tests' store in memory; one contract suite holds all three to
 * it (tests/helpers/factStoreContract.ts). A store is opened with its schema, `S`, which types what
 * it writes and lists.
 *
 * - A fact's id comes from its content, so writing the same fact again, from any agent, adds
 *   nothing.
 * - A store writes as one author, or none; each fact keeps the author that wrote it.
 * - Facts are never changed or deleted.
 * - A write is one batch, as its store declares (`batches`, slice-003a1, Design 3).
 */
export interface FactStore<S extends FactSchemas<S>> {
  readonly batches: Batches;
  readonly write: (facts: readonly FactOf<S>[]) => Promise<Written>;
  /** Every fact of a type, in no particular order, parsed by its schema. */
  readonly list: <T extends FactType<S>>(type: T) => Promise<readonly StoredOf<S, T>[]>;
  /**
   * Runs `body` with every other writer held off, so what it reads is still so when it writes (the
   * next slice id, and the write that takes it). SQLite locks the file; Evolu can't lock across
   * authors, so there it only runs `body`. A write within it is still all or none, whatever the body
   * does after it (slice-003a1, Design 3).
   */
  readonly exclusive: <R>(body: () => Promise<R>) => Promise<R>;
  readonly close: () => Promise<void>;
}

/** JSON with its object keys sorted, so the same fact always reads the same. */
export const canonicalJsonSchema = defaultBranded("CanonicalJson", z.string()).schema();
export type CanonicalJson = Inferred<typeof canonicalJsonSchema>;

export const canonicalJson = (value: unknown): CanonicalJson =>
  canonicalJsonSchema.parse(
    JSON.stringify(value, (_key, raw: unknown) =>
      raw !== null && typeof raw === "object" && !Array.isArray(raw)
        ? Object.fromEntries(Object.entries(raw).toSorted(([a], [b]) => a.localeCompare(b)))
        : raw,
    ),
  );

/** A fact's id: a hash of its type and fields, in Evolu's id format, the same in every store. */
export const factId = (fact: object): FactId =>
  factIdSchema.parse(createIdFromString(canonicalJson(fact)));

/** Facts with their ids, each id once, in the order given. */
export const withIds = <F extends object>(facts: readonly F[]): ReadonlyMap<FactId, F> =>
  new Map(facts.map((fact) => [factId(fact), fact]));
