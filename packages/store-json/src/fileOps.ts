import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FileText } from "dalbo-facts";
import type { LogRead } from "./logs.ts";

/**
 * The JSON store's durability contract (slice-003a3, Design 11): the file operations it makes, in
 * order, and nothing else. Node's adapter is one implementation (`adapters/node/fileOps.ts`); one
 * in memory records each operation and can stop after any (`shared-test/memoryFileOps.ts`), so
 * "stopped at each point of a write" is a unit property. That the OS keeps a synced file is trusted,
 * not tested.
 */

/** A path the JSON store reads or writes: absolute, under its root. */
export const jsonPathSchema = defaultBranded("JsonPath", z.string().min(1)).schema();
export type JsonPath = Inferred<typeof jsonPathSchema>;

/** What a file's name ends in till it's whole, and renamed over the one it's for: left behind by a `writeWhole` that was killed. */
export const HALF_WRITTEN = ".writing";

/** The file operations; each resolves once done, and none waits on another. */
export interface FileOps {
  /** A file's text; null when there's no file. */
  readonly read: (path: JsonPath) => Promise<FileText | null>;
  /** `text` added to the end of `path`, making it and its folders. */
  readonly append: (path: JsonPath, text: FileText) => Promise<void>;
  /**
   * `path` holding `text` alone, made with its folders when it isn't there; never seen half-written,
   * the old text or the new.
   */
  readonly writeWhole: (path: JsonPath, text: FileText) => Promise<void>;
  /** `path` cut back to its first `length` bytes. */
  readonly cutTo: (path: JsonPath, length: LogRead["length"]) => Promise<void>;
  /** The file at `path` removed; nothing when it isn't there. */
  readonly remove: (path: JsonPath) => Promise<void>;
  /** Every file under `folder`, however deep; none when it isn't there. */
  readonly list: (folder: JsonPath) => Promise<readonly JsonPath[]>;
  /** `path` synced, when it's there, then the folder it's in, so a made or removed file is kept. */
  readonly sync: (path: JsonPath) => Promise<void>;
}
