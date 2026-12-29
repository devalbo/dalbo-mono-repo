import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type FileText,
  fileTextSchema,
  JSON_STORE_FILES,
  jsonLogsAt,
  type JsonRoot,
} from "dalbo-facts";
import { type JsonPath, jsonPathSchema } from "./fileOps.ts";
import { type LogPath, logPathSchema } from "./logs.ts";
import type { LogFolder } from "#src/reading/logsNeeded.contract.ts";

/**
 * Where the JSON store's files are, from its root (slice-003a3, Designs 1, 2 and 7): the system of
 * record's folder, which the person gives; the logs under its `store/`, with the journal and the
 * stale pages' names; the pages beside `store/`.
 */

/** What a log's name ends in. */
export const LOG_ENDING = ".log.jsonl";

export interface JsonFiles {
  readonly root: JsonRoot;
  /** `<root>/store`, the logs' folder. */
  readonly store: JsonPath;
  /** A folder of logs under it. */
  readonly folder: (folder: LogFolder) => JsonPath;
  readonly journal: JsonPath;
  readonly pagesStale: JsonPath;
  /** A log's file. */
  readonly at: (log: LogPath) => JsonPath;
  /** A file under `store/` as its log's path; never the journal or the stale pages. */
  readonly logOf: (path: JsonPath) => LogPath;
  /** Whether a file under `store/` is a log: a `.log.jsonl`. */
  readonly isLog: (path: JsonPath) => boolean;
  /** A log as it's named in words: from the root, `store/<log>`. */
  readonly fromRoot: (log: LogPath) => ShownWords;
  /** A file that isn't there, read as empty. */
  readonly empty: FileText;
}

/** The JSON store's files under `root`. */
export const jsonFilesAt = (root: JsonRoot): JsonFiles => {
  const store = jsonPathSchema.parse(jsonLogsAt(root));
  return {
    root,
    store,
    folder: (folder) => jsonPathSchema.parse(`${store}/${folder}`),
    journal: jsonPathSchema.parse(`${store}/${JSON_STORE_FILES.journal}`),
    pagesStale: jsonPathSchema.parse(`${store}/${JSON_STORE_FILES.pagesStale}`),
    at: (log) => jsonPathSchema.parse(`${store}/${log}`),
    logOf: (path) => logPathSchema.parse(path.slice(store.length + 1)),
    isLog: (path) => path.endsWith(LOG_ENDING),
    fromRoot: (log) => shownWords(`${JSON_STORE_FILES.store}/${log}`),
    empty: fileTextSchema.parse(""),
  };
};
