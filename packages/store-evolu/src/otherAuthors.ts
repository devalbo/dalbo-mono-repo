import { evoluAuthorsIn, openEvoluReader } from "./evoluReader.ts";
import type { EvoluSchema } from "./evoluStore.ts";
import type { Agent, FactSchemas } from "dalbo-facts";
import type { OtherAuthors } from "./given.ts";
import type { EvoluFolder } from "#src/node/files.ts";

/** Every author's database in `folder` but `runner`'s, as they are when each is asked (slice-033, Design 4). */
export const otherAuthorsIn = <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  folder: EvoluFolder,
  runner: Agent,
): OtherAuthors<S> => ({
  now: async () => {
    const authors = await evoluAuthorsIn(folder);
    return authors.filter((author) => author !== runner);
  },
  opened: (author) => openEvoluReader(schema, { folder, author }),
});
