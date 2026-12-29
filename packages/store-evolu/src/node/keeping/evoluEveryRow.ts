import type { FactSchemas } from "dalbo-facts";
import type { EveryRow } from "dalbo-store-interface";
import type { EvoluDatabase } from "#src/evoluLook.ts";
import { openEvoluReader, together } from "#src/evoluReader.ts";
import type { EvoluSchema } from "#src/evoluStore.ts";
import { evoluAuthorsIn, type EvoluFolder } from "#src/node/files.ts";

/** Every author's database open to be read, as one: each row once, and none closed before the rest where one fails to open. */
export const evoluEveryRow = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  folder: EvoluFolder,
): Promise<EveryRow<S>> => {
  await using opening = new AsyncDisposableStack();
  const authors = await evoluAuthorsIn(folder);
  const stores: EvoluDatabase<S>[] = [];
  // One after another: each changes the working folder, and puts back the one it found.
  for (const author of authors) {
    const store = await openEvoluReader(schema, { folder, author });
    stores.push(opening.use(store));
  }
  const opened = opening.move();
  return {
    list: async (type) => {
      const lists = await Promise.all(stores.map((store) => store.list(type)));
      return together(lists);
    },
    [Symbol.asyncDispose]: () => opened.disposeAsync(),
  };
};
