import type { FactSchemas, StoreFolder } from "dalbo-facts";
import type { EvoluSchema } from "#src/evoluStore.ts";
import type { EvoluKeeping, EvoluLookedAfter } from "#src/given.ts";
import { evoluFolderIn, isFolderThere } from "#src/node/files.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import { authorsBroughtUp } from "./authorsBroughtUp.ts";
import { evoluEveryRow } from "./evoluEveryRow.ts";
import { evoluRewritten } from "./evoluRewritten.ts";
import { evoluRowsAsWritten } from "./evoluRowsAsWritten.ts";
import { openedWithOthers } from "./openedWithOthers.ts";

/** Evolu's store in one folder, looked after as `StoreKeeping` asks (slice-062b): what `adapters` gives the rest of dalbo. */
export const evoluKeeping =
  <S extends FactSchemas<S>>(schema: EvoluSchema<S>, given: EvoluLookedAfter) =>
  (at: StoreFolder): EvoluKeeping<S> => {
    const folder = evoluFolderIn(at);
    const { tables } = schema;
    const { running } = given;
    return {
      isThere: () => isFolderThere(folder),
      madeFor: (author) => madeWhole(tables, { folder, author }, running),
      broughtUp: () => authorsBroughtUp(tables, folder),
      rowsAsWritten: (kinds) => evoluRowsAsWritten(tables, folder, kinds),
      rewritten: (rewriting) => evoluRewritten({ tables, folder, running }, rewriting),
      everyRow: () => evoluEveryRow(schema, folder),
      opened: (author) => openedWithOthers(schema, { ...given, folder, author }),
    };
  };
