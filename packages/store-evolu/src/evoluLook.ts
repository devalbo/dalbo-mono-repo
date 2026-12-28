import { createQueryBuilder, type SharedOwner } from "@evolu/common";
import {
  type FactId,
  factIdSchema,
  type FactSchemas,
  type FactStore,
  type FactType,
  factTypeNameSchema,
  fieldNameSchema,
  type AskedById,
  type Look,
  parseStored,
  type RowsOf,
} from "dalbo-facts";
import type { EvoluSchema } from "#src/evoluStore.ts";
import { thrownFrom, type Whose } from "#src/faults/thrownFrom.ts";
import { type AnyTables, FACT_ROW_ID, type FactsEvolu, fromEvolu } from "#src/evoluTables.ts";

/** One author's Evolu database, a store by itself, asked for its ids and for rows by them too (slice-033c, Design 4). */
export interface EvoluDatabase<S extends FactSchemas<S>>
  extends FactStore<S>, Look<S>, AskedById<S> {}

/** How many ids one query names: a statement takes 32,766 words at most, SQLite's own limit. */
const IDS_A_QUERY = 30_000;

/**
 * A kind's rows of the group's own facts, all of them or those of these ids: not deleted, which dalbo never does anyway. Read from
 * the file each time, never Evolu's cache, which another process's write doesn't empty (slice-033, Design 4).
 */
const rowsInOver =
  <S extends FactSchemas<S>>(schema: EvoluSchema<S>, evolu: FactsEvolu, group: SharedOwner) =>
  async <T extends FactType<S>>(kind: T, ids: readonly FactId[] | null) => {
    const tables: AnyTables = schema.tables;
    const build = createQueryBuilder(tables);
    const fields = schema.facts[kind];
    const names = Object.keys(fields.shape).map((raw) => fieldNameSchema.parse(raw));
    const rows = await evolu.loadQuery(
      build((db) => {
        const all = db
          .selectFrom(factTypeNameSchema.parse(kind))
          .select(["id", "author", ...names])
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1);
        return ids === null
          ? all
          : all.where(
              "id",
              "in",
              ids.map((id) => FACT_ROW_ID.orThrow(id)),
            );
      }),
      { cache: false },
    );
    return rows.map((row) => parseStored(fields, fromEvolu(fields, row)));
  };

/** The ids alone of a kind's rows. */
const idsInOver =
  <S extends FactSchemas<S>>(
    schema: EvoluSchema<S>,
    evolu: FactsEvolu,
    group: SharedOwner,
  ): Look<S>["idsOf"] =>
  async (kind) => {
    const tables: AnyTables = schema.tables;
    const build = createQueryBuilder(tables);
    const rows = await evolu.loadQuery(
      build((db) =>
        db
          .selectFrom(factTypeNameSchema.parse(kind))
          .select("id")
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1),
      ),
      { cache: false },
    );
    return new Set(rows.map(({ id }) => factIdSchema.parse(id)));
  };

/** One author's database looked at: whole, by its ids alone, or by some of them. */
export const lookOver = <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  evolu: FactsEvolu,
  group: SharedOwner,
): Look<S> & AskedById<S> => {
  const rowsIn = rowsInOver(schema, evolu, group);
  const rowsOf: RowsOf<S> = async (kind, ids) => {
    const asked = [...ids];
    const parts = Array.from({ length: Math.ceil(asked.length / IDS_A_QUERY) }, (_, at) =>
      rowsIn(kind, asked.slice(at * IDS_A_QUERY, (at + 1) * IDS_A_QUERY)),
    );
    const lists = await Promise.all(parts);
    return lists.flat();
  };
  return {
    list: (kind) => rowsIn(kind, null),
    idsOf: idsInOver(schema, evolu, group),
    rowsOf,
    // One author's database has one row of an id.
    everyRowOf: rowsOf,
  };
};

/** The database `opening` gives, with whatever Evolu throws as it opens, and from it after, said as `whose` (slice-033d, Design 3). */
export const openedAs = async <S extends FactSchemas<S>>(
  opening: Promise<EvoluDatabase<S>>,
  whose: Whose,
): Promise<EvoluDatabase<S>> => {
  const thrown = thrownFrom(whose);
  const database = await opening.catch(thrown);
  return {
    batches: database.batches,
    write: (facts) => database.write(facts).catch(thrown),
    keep: (rows) => database.keep(rows).catch(thrown),
    list: (kind) => database.list(kind).catch(thrown),
    idsOf: (kind) => database.idsOf(kind).catch(thrown),
    rowsOf: (kind, ids) => database.rowsOf(kind, ids).catch(thrown),
    everyRowOf: (kind, ids) => database.everyRowOf(kind, ids).catch(thrown),
    exclusive: (body) => database.exclusive(body),
    [Symbol.asyncDispose]: () => database[Symbol.asyncDispose](),
  };
};
