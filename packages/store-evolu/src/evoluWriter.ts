import type { GoneRow, RowToTake } from "dalbo-store-interface";
import { createQueryBuilder, maxMutationSize, type SharedOwner, sqliteTrue } from "@evolu/common";
import {
  type AnyTables,
  askedInParts,
  FACT_ROW_ID,
  type FactsEvolu,
  toEvolu,
} from "./evoluTables.ts";
import {
  type Agent,
  type FactId,
  type FactOf,
  type FactSchemas,
  factIdSchema,
  factTypeNameSchema,
} from "dalbo-facts";
import { settlesBatch } from "#src/faults/settles.ts";

/**
 * The Evolu store's write (evoluStore.ts): the facts the group doesn't hold yet, measured, then
 * upserted in one batch, all or none (slice-003a1, Design 3).
 */

/** The app a store's rows are written with, and its tables. */
interface WrittenIn {
  readonly evolu: FactsEvolu;
  readonly tables: AnyTables;
  readonly group: SharedOwner;
}

/**
 * The ids among these that the group holds already, looked for in the tables of the kinds being
 * written alone (slice-003a2a): a fact's id is its kind's too, so it's in no other table.
 */
const heldIds = async <S extends FactSchemas<S>>(
  { evolu, tables, group }: WrittenIn,
  ids: ReadonlyMap<FactId, FactOf<S>>,
): Promise<ReadonlySet<FactId>> => {
  const wanted = [...ids.keys()];
  const kinds = new Set([...ids.values()].map(({ type }) => factTypeNameSchema.parse(type)));
  const held = await Promise.all(
    Object.keys(tables)
      .map((raw) => factTypeNameSchema.parse(raw))
      .filter((type) => kinds.has(type))
      .map((type) =>
        askedInParts(wanted, (part) =>
          evolu.loadQuery(
            createQueryBuilder(tables)((db) =>
              db
                .selectFrom(type)
                .select("id")
                .where("ownerId", "=", group.id)
                .where("id", "in", part),
            ),
          ),
        ),
      ),
  );
  return new Set(held.flat().map(({ id }) => factIdSchema.parse(id)));
};

/** A row over Evolu's size, and how big it is. */
interface OverSize extends GoneRow {
  readonly size: ReturnType<FactsEvolu["getMutationSize"]>;
}

/** Those over `maxMutationSize`, each measured as Evolu measures a mutation, its author with it. */
export const overSizeOf = <S extends FactSchemas<S>>(
  evolu: FactsEvolu,
  rows: readonly RowToTake<S>[],
): readonly OverSize[] =>
  rows.flatMap(({ id, author, fact: { type, ...fields } }) => {
    const size = evolu.getMutationSize(type, { ...toEvolu(fields), author });
    return size > maxMutationSize ? [{ type: factTypeNameSchema.parse(type), id, size }] : [];
  });

/**
 * The first over Evolu's size named; null where there's
 * none. Evolu throws at the call for it, after the facts before it were batched, so it's looked for before the first (slice-003a1,
 * Design 3, chosen 5), and before a write is noted for any store (slice-062g, Design 5). The schemas' own bounds are slice-003a2's.
 */
export const neverTakenBy = <S extends FactSchemas<S>>(
  evolu: FactsEvolu,
  rows: readonly RowToTake<S>[],
): Error | null => {
  const [large] = overSizeOf(evolu, rows);
  if (large === undefined) return null;
  return new Error(
    `${large.type} ${large.id.slice(0, 8)} is ${String(large.size)} bytes, over Evolu's maxMutationSize (${String(maxMutationSize)})`,
  );
};

/** Refused before the first is written, where Evolu would never take one. */
const checkSizes = <S extends FactSchemas<S>>(
  evolu: FactsEvolu,
  fresh: readonly (readonly [FactId, FactOf<S>])[],
  author: Agent,
): void => {
  const never = neverTakenBy<S>(
    evolu,
    fresh.map(([id, fact]) => ({ id, author, fact })),
  );
  if (never !== null) throw never;
};

/** What one Evolu batch does: the rows it marks deleted, and `author`'s facts it writes. */
interface OneBatch<S extends FactSchemas<S>> {
  readonly gone: readonly GoneRow[];
  readonly fresh: readonly (readonly [FactId, FactOf<S>])[];
  readonly author: Agent;
}

/** `batch` done, all or none: its last mutation settles it. */
const batchDone = <S extends FactSchemas<S>>(
  { evolu, group }: Pick<WrittenIn, "evolu" | "group">,
  { gone, fresh, author }: OneBatch<S>,
): Promise<void> => {
  const count = gone.length + fresh.length;
  return new Promise<void>((resolve, reject) => {
    if (count === 0) {
      resolve();
    }
    gone.forEach(({ type, id }, index) => {
      evolu.update(
        type,
        { id: FACT_ROW_ID.orThrow(id), isDeleted: sqliteTrue },
        { owner: group, ...settlesBatch({ index, count }, { resolve, reject }) },
      );
    });
    fresh.forEach(([id, { type, ...fields }], at) => {
      const index = gone.length + at;
      evolu.upsert(
        type,
        { ...toEvolu(fields), id: FACT_ROW_ID.orThrow(id), author },
        { owner: group, ...settlesBatch({ index, count }, { resolve, reject }) },
      );
    });
  });
};

/**
 * Marks `gone` deleted, then writes the facts the group doesn't hold yet, by the ids given, worked
 * out or kept, in one Evolu batch, all or none; gives the ids it wrote. A migration's rewrite marks
 * an older dalbo's rows deleted (slice-012c, R8: in place, behind the backup); a write marks none.
 */
export const rewriterOver =
  <S extends FactSchemas<S>>(into: WrittenIn, author: Agent) =>
  async (
    gone: readonly GoneRow[],
    ids: ReadonlyMap<FactId, FactOf<S>>,
  ): Promise<readonly FactId[]> => {
    const held = await heldIds(into, ids);
    const fresh = [...ids].filter(([id]) => !held.has(id));
    checkSizes(into.evolu, fresh, author);
    await batchDone<S>(into, { gone, fresh, author });
    return fresh.map(([id]) => id);
  };

/**
 * Writes the facts the group doesn't hold yet, by the ids given, worked out or kept, in one Evolu
 * batch, all or none; gives the ids it wrote.
 */
export const writerOver =
  <S extends FactSchemas<S>>(into: WrittenIn, author: Agent) =>
  (ids: ReadonlyMap<FactId, FactOf<S>>): Promise<readonly FactId[]> =>
    rewriterOver<S>(into, author)([], ids);
