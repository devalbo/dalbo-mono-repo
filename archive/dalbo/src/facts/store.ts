import { createIdFromString } from "@evolu/common";
import type { Fact, FactType, Stored } from "./schema.ts";

/** What a write did: facts it added, and facts already there (by id), which it left alone. */
export interface Written {
  readonly written: number;
  readonly skipped: number;
}

/**
 * Where dalbo keeps its facts. Two stores implement it (SQLite through Drizzle, and Evolu), and one
 * test suite holds both to it (tests/helpers/factStoreContract.ts).
 *
 * - A fact's id comes from its content, so writing the same fact again, from any agent, adds
 *   nothing.
 * - A store writes as one author, or none; each fact keeps the author that wrote it.
 * - Facts are never changed or deleted.
 */
export interface FactStore {
  readonly write: (facts: readonly Fact[]) => Promise<Written>;
  /** Every fact of a type, in no particular order. */
  readonly list: <T extends FactType>(type: T) => Promise<readonly Stored<T>[]>;
  /**
   * Runs `body` with every other writer held off, so what it reads is still so when it writes: a
   * claim's look for a free slot and its write. SQLite locks the file (other processes wait);
   * Evolu can't lock across authors, so there it only runs `body`, and slots use SQLite.
   */
  readonly exclusive: <T>(body: () => Promise<T>) => Promise<T>;
  readonly close: () => Promise<void>;
}

/** JSON with its object keys sorted, so the same fact always reads the same. */
export const canonicalJson = (value: unknown): string =>
  JSON.stringify(value, (_key, raw: unknown) =>
    raw !== null && typeof raw === "object" && !Array.isArray(raw)
      ? Object.fromEntries(Object.entries(raw).toSorted(([a], [b]) => a.localeCompare(b)))
      : raw,
  );

/** A fact's id: a hash of its type and fields, in Evolu's id format, the same in every store. */
export const factId = (fact: Fact): string => createIdFromString(canonicalJson(fact));

/** Facts with their ids, each id once, in the order given. */
export const withIds = (facts: readonly Fact[]): ReadonlyMap<string, Fact> =>
  new Map(facts.map((fact) => [factId(fact), fact]));
