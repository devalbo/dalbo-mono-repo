import { evoluAuthorsIn, openEvoluReader } from "../evoluReader.ts";
import { DALBO_EVOLU } from "../evoluStore.ts";
import type { Agent } from "../sliceSchema.ts";
import type { OtherAuthors } from "../storeHolding.contract.ts";
import type { EvoluFolder } from "./files.ts";

/** Every author's database in `folder` but `runner`'s, as they are when each is asked (slice-033, Design 4). */
export const otherAuthorsIn = (folder: EvoluFolder, runner: Agent): OtherAuthors => ({
  now: async () => (await evoluAuthorsIn(folder)).filter((author) => author !== runner),
  opened: async (author) => {
    const store = await openEvoluReader(DALBO_EVOLU, { folder, author });
    return { ...store, [Symbol.asyncDispose]: () => store.close() };
  },
});
