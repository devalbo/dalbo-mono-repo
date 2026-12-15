import type { z } from "zod";
import type { FolderPath, RepoPath } from "./report.ts";

/**
 * What the checks read through, so their judging is pure and the unit tests reach it (slice-017,
 * Design 3: "the core takes the paths listed, and `bin/` lists them through a runner"). `bin/`
 * gives Node's: the file system, and git's list of files.
 */

/** A file's text, by its path from the root; null when it isn't there. */
export type ReadText = (path: RepoPath) => string | null;

/** The files under the root git tracks or would, each on disk, from the root; null when git can't. */
export type ListPaths = () => readonly RepoPath[] | null;

/** What a check reads through, at a root. */
export interface Ports {
  readonly readText: ReadText;
  readonly listPaths: ListPaths;
}

/** A JSON file read and checked: its value, or why it can't be used. */
export type JsonRead<T> =
  | { readonly kind: "read"; readonly value: T }
  | { readonly kind: "unusable"; readonly why: string };

/** The JSON file at `path`, checked by `schema`. */
export const readJson = <T>(read: ReadText, path: RepoPath, schema: z.ZodType<T>): JsonRead<T> => {
  const text = read(path);
  if (text === null) return { kind: "unusable", why: `${path}: not there` };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { kind: "unusable", why: `${path}: not JSON` };
  }
  const checked = schema.safeParse(json);
  return checked.success
    ? { kind: "read", value: checked.data }
    : {
        kind: "unusable",
        why: `${path}: not as it should be: ${checked.error.issues.map(({ path: at, message }) => `${at.join(".") || "(top)"} ${message}`).join("; ")}`,
      };
};

/** The ports at a root: Node's in `bin/`, a test's own in the unit tests. */
export type PortsAt = (root: FolderPath) => Ports;
