import type { PageRow } from "dalbo-store-interface";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { lineOf, logOf, placedSchema } from "#src/logs.ts";
import { JSON_ROOT } from "./jsonStores.ts";
import type { MemoryFileOps } from "./memoryFileOps.ts";

const FILES = jsonFilesAt(JSON_ROOT);

/** `rows` added to their logs, as a write leaves them. */
export const logged = (files: MemoryFileOps["files"], rows: readonly PageRow[]): void => {
  for (const row of rows) {
    const log = FILES.at(logOf(placedSchema.parse(row)));
    files.set(log, `${files.get(log) ?? ""}${lineOf(row)}`);
  }
};
