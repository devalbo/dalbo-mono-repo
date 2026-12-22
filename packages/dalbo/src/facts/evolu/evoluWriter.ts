import { createQueryBuilder, maxMutationSize, type SharedOwner, sqliteTrue } from "@evolu/common";
import { type AnyTables, FACT_ROW_ID, type FactsEvolu, toEvolu } from "./evoluTables.ts";
import type { Agent } from "../sliceSchema.ts";
import {
  type FactId,
  type FactOf,
  type FactSchemas,
  type FactTypeName,
  factTypeNameSchema,
} from "../schema.ts";
import { settlesBatch } from "./waitFor.ts";

/**
 * The Evolu store's write (evoluStore.ts): the facts the group doesn't hold yet, measured, then
 * upserted in one batch, all or none (slice-003a1, Design 3).
 */

/**
 * The ids among these that the group holds already, looked for in the tables of the kinds being
 * written alone (slice-003a2a): a fact's id is its kind's too, so it's in no other table.
 */
const heldIds = async (
  evolu: FactsEvolu,
  tables: AnyTables,
  group: SharedOwner,
  ids: ReadonlyMap<FactId, { readonly type: string }>,
): Promise<ReadonlySet<FactId>> => {
  const wanted = [...ids.keys()].map((raw) => FACT_ROW_ID.orThrow(raw));
  const kinds = new Set([...ids.values()].map(({ type }) => type));
  const held = await Promise.all(
    Object.keys(tables)
      .filter((raw) => kinds.has(raw))
      .map((raw) => {
        const type = factTypeNameSchema.parse(raw);
        return evolu.loadQuery(
          createQueryBuilder(tables)((db) =>
            db
              .selectFrom(type)
              .select("id")
              .where("ownerId", "=", group.id)
              .where("id", "in", wanted),
          ),
        );
      }),
  );
  const heldSet = new Set<string>(held.flat().map((row) => row.id));
  return new Set([...ids.keys()].filter((raw) => heldSet.has(raw)));
};

/**
 * Each fact measured as Evolu measures a mutation, and refused, naming it, when one is over
 * `maxMutationSize`: Evolu throws at the call for it, after the facts before it were batched, so
 * it's checked before the first (slice-003a1, Design 3, chosen 5). The schemas' own bounds are
 * slice-003a2's.
 */
const checkSizes = <S extends FactSchemas<S>>(
  evolu: FactsEvolu,
  fresh: readonly (readonly [FactId, FactOf<S>])[],
  author: Agent,
): void => {
  for (const [id, { type, ...fields }] of fresh) {
    const size = evolu.getMutationSize(type, { ...toEvolu(fields), author });
    if (size > maxMutationSize) {
      throw new Error(
        `${type} ${id.slice(0, 8)} is ${String(size)} bytes, over Evolu's maxMutationSize (${String(maxMutationSize)})`,
      );
    }
  }
};

/** A row to mark deleted: its kind, whose table it's in, and its id. */
export interface GoneRow {
  readonly type: FactTypeName;
  readonly id: FactId;
}

/**
 * Marks `gone` deleted, then writes the facts the group doesn't hold yet, by the ids given, worked
 * out or kept, in one Evolu batch, all or none; gives the ids it wrote. A migration's rewrite marks
 * an older dalbo's rows deleted (slice-012c, R8: in place, behind the backup); a write marks none.
 */
export const rewriterOver =
  <S extends FactSchemas<S>>(
    evolu: FactsEvolu,
    tables: AnyTables,
    group: SharedOwner,
    author: Agent,
  ) =>
  async (
    gone: readonly GoneRow[],
    ids: ReadonlyMap<FactId, FactOf<S>>,
  ): Promise<readonly FactId[]> => {
    const held = await heldIds(evolu, tables, group, ids);
    const fresh = [...ids].filter(([id]) => !held.has(id));
    checkSizes(evolu, fresh, author);
    const count = gone.length + fresh.length;
    await new Promise<void>((resolve, reject) => {
      if (count === 0) {
        resolve();
      }
      gone.forEach(({ type, id }, index) => {
        evolu.update(
          type,
          { id: FACT_ROW_ID.orThrow(id), isDeleted: sqliteTrue },
          { owner: group, ...settlesBatch(index, count, resolve, reject) },
        );
      });
      fresh.forEach(([id, { type, ...fields }], index) => {
        evolu.upsert(
          type,
          { ...toEvolu(fields), id: FACT_ROW_ID.orThrow(id), author },
          { owner: group, ...settlesBatch(gone.length + index, count, resolve, reject) },
        );
      });
    });
    return fresh.map(([id]) => id);
  };

/**
 * Writes the facts the group doesn't hold yet, by the ids given, worked out or kept, in one Evolu
 * batch, all or none; gives the ids it wrote.
 */
export const writerOver =
  <S extends FactSchemas<S>>(
    evolu: FactsEvolu,
    tables: AnyTables,
    group: SharedOwner,
    author: Agent,
  ) =>
  (ids: ReadonlyMap<FactId, FactOf<S>>): Promise<readonly FactId[]> =>
    rewriterOver<S>(evolu, tables, group, author)([], ids);
