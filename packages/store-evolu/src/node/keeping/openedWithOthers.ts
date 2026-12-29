import type { FactSchemas } from "dalbo-facts";
import type { EvoluDatabase } from "#src/evoluLook.ts";
import { everyEvoluStore } from "#src/evoluReader.ts";
import { type EvoluSchema, openEvoluStore } from "#src/evoluStore.ts";
import type { EvoluStoreGiven } from "#src/given.ts";
import { otherAuthorsIn } from "#src/otherAuthors.ts";

/** An author's store open to write their own rows, and to read everybody's. */
export const openedWithOthers = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  given: EvoluStoreGiven,
): Promise<EvoluDatabase<S>> => {
  const own = await openEvoluStore(schema, given);
  return everyEvoluStore(own, otherAuthorsIn(schema, given.folder, given.author));
};
