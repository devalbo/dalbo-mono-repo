import { filedRowsIn, filedTextSchema } from "#src/reading/filedList.ts";
import { repoPathSchema } from "#src/report.ts";
import type { NakedListIn } from "./naked.contract.ts";

/** naked-types.approved.json, read (slice-038b, Design 5): each file's count, and why where it has to have them. */

export const LIST_FILE = repoPathSchema.parse("naked-types.approved.json");

export const nakedListIn: NakedListIn = (text) =>
  filedRowsIn(LIST_FILE, filedTextSchema.parse(text)).map(({ file, most, forGood }) => ({
    file,
    naked: most,
    forGood,
  }));
