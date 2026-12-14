import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { type FileText, fileTextSchema } from "../../adapters/ports.ts";
import { JSON_STORE_FILES } from "../storeWhere.ts";
import { type JsonPath, jsonPathSchema } from "./fileOps.ts";
import { type LogPath, logPathSchema } from "./logs.ts";

/**
 * Where the JSON store's files are, from its root (slice-003a3, Designs 1, 2 and 7): the system of
 * record's folder, which the person gives; the logs under its `store/`, with the journal and the
 * stale pages' names; the pages beside `store/`.
 */

/** The JSON store's root: the system of record's folder, absolute, never a default (Design 1). */
export const jsonRootSchema = defaultBranded(
  "JsonRoot",
  z.string().regex(/^\/./u, "an absolute path, as /…/docs/dalbo/system-of-record"),
).schema();
export type JsonRoot = Inferred<typeof jsonRootSchema>;

export interface JsonFiles {
  readonly root: JsonRoot;
  /** `<root>/store`, the logs' folder. */
  readonly store: JsonPath;
  readonly journal: JsonPath;
  readonly pagesStale: JsonPath;
  /** A log's file. */
  readonly at: (log: LogPath) => JsonPath;
  /** A file under `store/` as its log's path; never the journal or the stale pages. */
  readonly logOf: (path: JsonPath) => LogPath;
  /** Whether a file under `store/` is a log: a `.log.jsonl`. */
  readonly isLog: (path: JsonPath) => boolean;
  /** A log as it's named in words: from the root, `store/<log>`. */
  readonly fromRoot: (log: LogPath) => string;
  /** A file that isn't there, read as empty. */
  readonly empty: FileText;
}

/** The JSON store's files under `root`. */
export const jsonFilesAt = (root: JsonRoot): JsonFiles => {
  const store = jsonPathSchema.parse(`${root}/${JSON_STORE_FILES.store}`);
  return {
    root,
    store,
    journal: jsonPathSchema.parse(`${store}/${JSON_STORE_FILES.journal}`),
    pagesStale: jsonPathSchema.parse(`${store}/${JSON_STORE_FILES.pagesStale}`),
    at: (log) => jsonPathSchema.parse(`${store}/${log}`),
    logOf: (path) => logPathSchema.parse(path.slice(store.length + 1)),
    isLog: (path) => path.endsWith(".log.jsonl"),
    fromRoot: (log) => `${JSON_STORE_FILES.store}/${log}`,
    empty: fileTextSchema.parse(""),
  };
};
