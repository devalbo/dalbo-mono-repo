import { createQueryBuilder, type SharedOwner } from "@evolu/common";
import {
  agentSchema,
  factIdSchema,
  type FactSchema,
  type FactTypeName,
  fieldNameSchema,
} from "dalbo-facts";
import type { KindsAsWritten, RowAsWritten } from "dalbo-store-interface";
import { z } from "zod";
import { type AnyTables, type FactsEvolu, fromEvolu } from "#src/evoluTables.ts";
import { evoluAuthorsIn, type EvoluFolder } from "#src/node/files.ts";
import { inDatabase } from "./inDatabase.ts";

/** Every row there is in Evolu's store, before anything is brought up (slice-062b, Design 6): each author's database read, and none of its rows checked. */

const headSchema = z.looseObject({ id: factIdSchema, author: agentSchema.nullable() });

/** An author's database, and what it's asked with. */
interface Asked {
  readonly evolu: FactsEvolu;
  readonly group: SharedOwner;
  readonly tables: AnyTables;
}

/** One kind's rows in one database: a field a row was written without is null, as the column was made since. */
const rowsOf = async (
  { evolu, group, tables }: Asked,
  type: FactTypeName,
  schema: FactSchema,
): Promise<readonly RowAsWritten[]> => {
  const names = Object.keys(schema.shape).map((raw) => fieldNameSchema.parse(raw));
  const query = createQueryBuilder(tables)((db) =>
    db
      .selectFrom(type)
      .select(["id", "author", ...names])
      .where("ownerId", "=", group.id)
      .where("isDeleted", "is not", 1),
  );
  const rows = await evolu.loadQuery(query, { cache: false });
  return rows.map((row) => {
    const { id, author, ...fields } = headSchema.parse(fromEvolu(schema, row));
    return { type, id, author, fields, at: null };
  });
};

/** Two rows by their authors' names, by their characters' codes. */
const byAuthor = (
  { author: a }: RowAsWritten,
  { author: b }: RowAsWritten,
): ReturnType<typeof Math.sign> => {
  const [one, other] = [String(a), String(b)];
  return Number(one > other) - Number(one < other);
};

/** Each row of these kinds once, by its id, whoever's database holds it: the first author's by name, as version 1 made an id without its author. */
export const evoluRowsAsWritten = async (
  tables: AnyTables,
  folder: EvoluFolder,
  kinds: KindsAsWritten,
): Promise<readonly RowAsWritten[]> => {
  const authors = await evoluAuthorsIn(folder);
  const held: RowAsWritten[] = [];
  for (const author of authors) {
    const lists = await inDatabase(tables, { folder, author }, ({ evolu, group }) =>
      Promise.all(
        [...kinds].map(([type, schema]) => rowsOf({ evolu, group, tables }, type, schema)),
      ),
    );
    held.push(...lists.flat());
  }
  const lastFirst = held.toSorted(byAuthor).toReversed();
  return [...new Map(lastFirst.map((row) => [row.id, row])).values()];
};
