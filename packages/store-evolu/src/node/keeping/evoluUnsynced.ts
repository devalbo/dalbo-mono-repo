import type { FactSchemas, Running, StoreFolder } from "dalbo-facts";
import type { EvoluSchema } from "#src/evoluStore.ts";
import type { EvoluUnsynced } from "#src/given.ts";
import { evoluFolderIn, isFolderThere } from "#src/node/files.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import { authorsBroughtUp } from "./authorsBroughtUp.ts";
import { evoluEveryRow } from "./evoluEveryRow.ts";
import { evoluRewritten } from "./evoluRewritten.ts";
import { evoluRowsAsWritten } from "./evoluRowsAsWritten.ts";

/** All that's asked of Evolu's store in one folder which reaches no relay: so whoever makes it, reads it whole or migrates it names none (slice-062b). */
export const evoluUnsynced =
  <S extends FactSchemas<S>>(schema: EvoluSchema<S>, running: Running) =>
  (at: StoreFolder): EvoluUnsynced<S> => {
    const folder = evoluFolderIn(at);
    const { tables } = schema;
    return {
      isThere: () => isFolderThere(folder),
      madeFor: (author) => madeWhole(tables, { folder, author }, running),
      broughtUp: () => authorsBroughtUp(tables, folder),
      rowsAsWritten: (kinds) => evoluRowsAsWritten(tables, folder, kinds),
      rewritten: (rewriting) => evoluRewritten({ tables, folder, running }, rewriting),
      everyRow: () => evoluEveryRow(schema, folder),
    };
  };
