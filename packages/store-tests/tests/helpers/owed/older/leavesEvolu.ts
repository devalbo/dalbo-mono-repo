import { evoluKeeping, evoluTableOf, EVOLU_TABLES } from "dalbo-store-evolu";
import { EVOLU_GIVEN } from "#tests/helpers/owed/keepings.ts";
import { ANOTHER, ME } from "#tests/helpers/owed/words.ts";
import { storeFolderIn } from "#tests/helpers/realStores.ts";
import { type Leaves, OLD_WRITTEN, OLDER } from "./rows.ts";

/** Evolu's store as an older dalbo made it (slice-062d). */

const { slikRelatesTo: _nor, ...HAD_EVOLU } = EVOLU_TABLES;
const OLDER_EVOLU = {
  facts: OLDER,
  tables: { ...HAD_EVOLU, slikWritten: evoluTableOf(OLD_WRITTEN) },
};

export const leavesEvolu: Leaves = async (top, rows) => {
  for (const author of [ME, ANOTHER]) {
    const theirs = rows.filter((row) => row.author === author);
    const keeping = evoluKeeping(OLDER_EVOLU, EVOLU_GIVEN)(storeFolderIn(top));
    await using own = await keeping.opened(author);
    await own.keep(theirs);
  }
};
