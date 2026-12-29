import { createQueryBuilder, type SharedOwner } from "@evolu/common";
import {
  agentSchema,
  factIdSchema,
  type FactSchema,
  type FactTypeName,
  fieldNameSchema,
  type OldRow,
} from "dalbo-facts";
import type { KindsAsWritten } from "dalbo-store-interface";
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
): Promise<readonly OldRow[]> => {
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
    return { type, id, author, fields };
  });
};

/** Each row of these kinds once, by its id, whoever's database holds it. */
export const evoluRowsAsWritten = async (
  tables: AnyTables,
  folder: EvoluFolder,
  kinds: KindsAsWritten,
): Promise<readonly OldRow[]> => {
  const authors = await evoluAuthorsIn(folder);
  const held = new Map<OldRow["id"], OldRow>();
  for (const author of authors) {
    const lists = await inDatabase(tables, { folder, author }, ({ evolu, group }) =>
      Promise.all(
        [...kinds].map(([type, schema]) => rowsOf({ evolu, group, tables }, type, schema)),
      ),
    );
    for (const row of lists.flat()) held.set(row.id, row);
  }
  return [...held.values()];
};
