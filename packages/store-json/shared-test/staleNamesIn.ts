import { fileTextSchema } from "dalbo-facts";
import type { PagePath } from "dalbo-store-interface";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { staleIn } from "#src/pages/staleNames.ts";
import { JSON_ROOT } from "./jsonStores.ts";
import type { MemoryFileOps } from "./memoryFileOps.ts";

const FILES = jsonFilesAt(JSON_ROOT);
const textSchema = fileTextSchema.nullable();

/** The pages the stale list in `files` names, as the store reads it. */
export const staleNamesIn = ({ files }: Pick<MemoryFileOps, "files">): readonly PagePath[] =>
  staleIn(textSchema.parse(files.get(FILES.pagesStale) ?? null));
