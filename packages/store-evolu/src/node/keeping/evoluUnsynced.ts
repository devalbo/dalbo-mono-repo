import type { FactSchemas, StoreFolder } from "dalbo-facts";
import type { EvoluSchema } from "#src/evoluStore.ts";
import type { EvoluCopiedBy, EvoluUnsynced } from "#src/given.ts";
import { evoluFolderIn, whetherThere } from "#src/node/files.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import { authorsBroughtUp } from "./authorsBroughtUp.ts";
import { evoluCopied } from "#src/node/evoluCopied.ts";
import { evoluEveryRow } from "./evoluEveryRow.ts";
import { evoluCantTake, evoluRewritten } from "./evoluRewritten.ts";
import { evoluRowsAsWritten } from "./evoluRowsAsWritten.ts";

/** All that's asked of Evolu's store in one folder which reaches no relay: so whoever makes it, reads it whole or migrates it names none (slice-062b). */
export const evoluUnsynced =
  <S extends FactSchemas<S>>(schema: EvoluSchema<S>, given: EvoluCopiedBy) =>
  (at: StoreFolder): EvoluUnsynced<S> => {
    const folder = evoluFolderIn(at);
    const { tables } = schema;
    const { running } = given;
    return {
      ...whetherThere(folder),
      madeFor: (author) => madeWhole(tables, { folder, author }, running),
      broughtUp: () => authorsBroughtUp(tables, folder),
      copiedTo: (to) => evoluCopied(folder, evoluFolderIn(to), given),
      rowsAsWritten: (kinds) => evoluRowsAsWritten(tables, folder, kinds),
      rewritten: (rewriting) => evoluRewritten({ tables, folder, running }, rewriting),
      cantTake: (runner, rows) => evoluCantTake({ tables, folder }, runner, rows),
      everyRow: () => evoluEveryRow(schema, folder),
    };
  };
