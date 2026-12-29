import type { FactSchemas, StoreFolder } from "dalbo-facts";
import type { EvoluSchema } from "#src/evoluStore.ts";
import type { EvoluKeeping, EvoluLookedAfter } from "#src/given.ts";
import { evoluFolderIn } from "#src/node/files.ts";
import { evoluUnsynced } from "./evoluUnsynced.ts";
import { openedWithOthers } from "./openedWithOthers.ts";

/** Evolu's store in one folder, looked after as `StoreKeeping` asks (slice-062b): opened, it syncs through the relay given. */
export const evoluKeeping =
  <S extends FactSchemas<S>>(schema: EvoluSchema<S>, given: EvoluLookedAfter) =>
  (at: StoreFolder): EvoluKeeping<S> => ({
    ...evoluUnsynced(schema, given.running)(at),
    opened: (author) => openedWithOthers(schema, { ...given, folder: evoluFolderIn(at), author }),
  });
