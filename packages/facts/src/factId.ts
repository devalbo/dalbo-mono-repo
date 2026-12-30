import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { RowGiven } from "#src/basics/rowRefused.ts";
import { type FactId, factIdSchema } from "./schema.ts";
import type { Agent } from "./sliceSchema.ts";

/**
 * A fact's id (slice-003a2a, Design 4): the first 16 bytes of SHA-256 over the fact's canonical JSON,
 * base64url, Evolu's id format, the one its `createIdFromString` gives. Worked out with Web Crypto,
 * so it's the same in a browser; async, as Web Crypto is. A store works ids out before its write's
 * transaction, so nothing is awaited between its inserts.
 */

/** JSON with its object keys sorted, so the same fact always reads the same. */
export const canonicalJsonSchema = defaultBranded("CanonicalJson", z.string()).schema();
export type CanonicalJson = Inferred<typeof canonicalJsonSchema>;

/**
 * JSON with each object's keys sorted by their UTF-16 code units, as RFC 8785 sorts them; numbers and
 * strings as `JSON.stringify` writes them, which is RFC 8785's for every value a fact holds.
 */
export const canonicalJson = (value: unknown): CanonicalJson =>
  canonicalJsonSchema.parse(
    JSON.stringify(value, (_key, raw: z.core.util.JSONType) =>
      raw !== null && typeof raw === "object" && !Array.isArray(raw)
        ? Object.fromEntries(Object.entries(raw).toSorted(([a], [b]) => (a < b ? -1 : 1)))
        : raw,
    ),
  );

/** How many of the digest's bytes an id keeps. */
const ID_BYTES = 16;

/** An id's bytes as base64url, unpadded. */
const idOfBytes = (bytes: Uint8Array): FactId =>
  factIdSchema.parse(
    btoa(String.fromCodePoint(...bytes))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/u, ""),
  );

/** The id of what's hashed: the first 16 bytes of SHA-256 over its canonical JSON, base64url. */
const idOfJson = async (json: CanonicalJson): Promise<FactId> => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(json));
  return idOfBytes(new Uint8Array(digest, 0, ID_BYTES));
};

/**
 * A fact's id: a hash of its type, its author and its fields (slice-003a2a, Design 3), the same in
 * every store. The same words by two authors are two rows, each its author's; a fact written with no
 * author has `author: null` in what's hashed.
 */
export const factId = (fact: RowGiven, author: Agent | null): Promise<FactId> =>
  idOfJson(canonicalJson({ ...fact, author }));

/**
 * A version-1 fact's id, worked out version 1's way: its type and fields, without its author
 * (slice-003a2a, implementation 11). Only the tests' old stores are made with it.
 */
export const versionOneIdOf = (fact: RowGiven): Promise<FactId> => idOfJson(canonicalJson(fact));

/** How a store's version makes a fact's id: this version's `factId`, or version 1's. */
export type IdOf = (fact: RowGiven, author: Agent | null) => Promise<FactId>;

/** Facts with their ids, by their author, each id once, in the order given; `factId` unless said. */
export const withIds = async <F extends RowGiven>(
  facts: readonly F[],
  author: Agent | null,
  idOf: IdOf = factId,
): Promise<ReadonlyMap<FactId, F>> => {
  const all = await Promise.all(
    facts.map(async (fact): Promise<readonly [FactId, F]> => {
      const id = await idOf(fact, author);
      return [id, fact];
    }),
  );
  return new Map(all);
};
