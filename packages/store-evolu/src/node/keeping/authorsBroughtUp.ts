import { createQueryBuilder } from "@evolu/common";
import { type Agent, factTypeNameSchema } from "dalbo-facts";
import type { AnyTables } from "#src/evoluTables.ts";
import { evoluAuthorsIn, type EvoluFolder } from "#src/node/files.ts";
import { inDatabase } from "./inDatabase.ts";

/** Each author's database opened and asked one thing: the first query is what has Evolu make the tables and columns it lacks. */
export const authorsBroughtUp = async (
  tables: AnyTables,
  folder: EvoluFolder,
): Promise<readonly Agent[]> => {
  const authors = await evoluAuthorsIn(folder);
  const queries = Object.keys(tables)
    .slice(0, 1)
    .map((raw) => factTypeNameSchema.parse(raw))
    .map((type) => createQueryBuilder(tables)((db) => db.selectFrom(type).select("id").limit(1)));
  for (const author of authors) {
    await inDatabase(tables, { folder, author }, ({ evolu }) =>
      Promise.all(queries.map((query) => evolu.loadQuery(query, { cache: false }))),
    );
  }
  return authors;
};
