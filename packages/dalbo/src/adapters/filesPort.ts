import type { FilePath, FileText } from "./ports.ts";

/** The files dalbo reads and writes, through its adapter. */
export interface Files {
  readonly readText: (path: FilePath) => Promise<FileText>;
  /** What a file holds, as bytes: a zip `facts import` reads. */
  readonly readBytes: (path: FilePath) => Promise<Uint8Array>;
  readonly exists: (path: FilePath) => Promise<boolean>;
  /** Writes `text` to `path`, making its folders. */
  readonly writeText: (path: FilePath, text: FileText) => Promise<void>;
  /** Writes `bytes` to `path`, a file new there, making its folders; refused when one is there. */
  readonly writeBytes: (path: FilePath, bytes: Uint8Array) => Promise<void>;
  /** `path` absolute, each link followed; as it's written, made absolute, where there's none there. */
  readonly realPath: (path: FilePath) => Promise<FilePath>;
  /** Adds `text` to the end of `path`, making it and its folders (slice-013a's pending file). */
  readonly appendText: (path: FilePath, text: FileText) => Promise<void>;
  /** Moves `from` to `to`, at once; refused when `from` isn't there. */
  readonly rename: (from: FilePath, to: FilePath) => Promise<void>;
  /** Removes the file at `path`; nothing when it isn't there. */
  readonly remove: (path: FilePath) => Promise<void>;
  /** The files in `folder`, each its whole path; none when there's no folder (slice-012b). */
  readonly list: (folder: FilePath) => Promise<readonly FilePath[]>;
  /** Whether `path` is a folder: a block's `cd` to one that isn't is stopped (slice-012b). */
  readonly isFolder: (path: FilePath) => Promise<boolean>;
}
