import {
  type FilePath,
  filePathSchema,
  fileTextSchema,
} from "../../../../src/facts/basics/paths.ts";
import { sha256Of } from "../../../../src/facts/export/manifest.ts";
import {
  type FileRead,
  gitListSchema,
  type ScanPorts,
} from "../../../../src/secrets/scan/ports.ts";

/**
 * The scan's ports stood in (slice-024, Design 2): git's list as its bytes come, NUL after each name,
 * and the files by path. A path listed and not in `files` is gone; one given as null can't be read.
 */

export const LIST = filePathSchema.parse("secrets-scan-allowed.approved.json");

export const pathOf = (path: string): FilePath => filePathSchema.parse(path);

/** Git's list of `paths`, NUL after each, as `git ls-files -z` prints it. */
export const gitListOf = (paths: readonly string[]) =>
  gitListSchema.parse(paths.map((path) => `${path}\0`).join(""));

const readOf = (files: Readonly<Record<string, string | null>>, path: FilePath): FileRead => {
  const text = files[path];
  if (text === undefined) return { is: "gone" };
  return text === null ? { is: "failed" } : { is: "read", text: fileTextSchema.parse(text) };
};

/** The ports over `files`, git listing each of them, or `listed` in their place. */
export const fakeScan = (
  files: Readonly<Record<string, string | null>>,
  listed: readonly string[] | null = Object.keys(files),
): ScanPorts => ({
  gitList: () => Promise.resolve(listed === null ? null : gitListOf(listed)),
  read: (path) => Promise.resolve(readOf(files, path)),
});

/** The SHA-256 of `text`, as a row holds it. */
export const hashOf = (text: string) => sha256Of(new TextEncoder().encode(text));

/** A row of the list, as its file holds it: for `file`, the match `text`. */
export const rowOf = async (file: string, text: string) => ({
  file,
  sha256: await hashOf(text),
  why: "prose, no secret",
  approved: "devalbo, 2026-12-20",
});

/** The list's text, holding `rows`. */
export const listOf = (...rows: readonly Awaited<ReturnType<typeof rowOf>>[]): string =>
  JSON.stringify(rows);
