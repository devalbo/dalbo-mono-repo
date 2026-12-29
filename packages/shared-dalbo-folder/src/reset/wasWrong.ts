import { shownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import type { FolderPath, Places } from "#src/node/places.ts";
import { allReadIn } from "#src/node/rows.ts";
import type { Connection } from "#src/node/sqlite.ts";
import { brokenOrThrown } from "#src/say/broken.ts";
import { SHARED_RECORD } from "#src/sharedRecord.contract.ts";
import { onCopy, readAt } from "./asItWas.ts";
import type { WasWrong } from "./reset.contract.ts";

/** What was wrong with the old record (slice-031h6): each row by its schema, and then SQLite's own check. */

const checkedSchema = z.tuple([z.object({ integrity_check: shownWordsSchema })]);
const wrongIn = (connection: Connection, record: FolderPath): WasWrong => {
  try {
    allReadIn(connection, record);
    const rows = connection.all(shownWords("pragma integrity_check(1)"));
    const [{ integrity_check: said }] = checkedSchema.parse(rows);
    return said === "ok"
      ? { is: "nothing-found" }
      : { is: "not-sqlite", said: shownWords(said.replaceAll("\n", " ")) };
  } catch (error) {
    return brokenOrThrown(z.instanceof(Error).parse(error), { record });
  }
};

const NOT_THERE: WasWrong = {
  is: "not-readable",
  said: shownWords(`${SHARED_RECORD} isn't there`),
};
/** Of the record in `from`, read in a copy. */
export const wasWrong = (places: Places, from: FolderPath): WasWrong =>
  onCopy(places, from, (record) => readAt(record, wrongIn) ?? NOT_THERE);
