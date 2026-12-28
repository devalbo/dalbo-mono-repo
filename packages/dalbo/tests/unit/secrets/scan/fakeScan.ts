import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import type { z } from "zod";
import { sha256Of } from "../../../../src/facts/export/manifest.ts";
import {
  type FileRead,
  gitListSchema,
  type ScanPorts,
} from "../../../../src/secrets/scan/ports.ts";
import type { plainTextSchema } from "#src/secrets/shapes.ts";

/**
 * The scan's ports stood in (slice-024, Design 2): git's list as its bytes come, NUL after each name,
 * and the files by path. A path listed and not in `files` is gone; one given as null can't be read.
 */

export const LIST = filePathSchema.parse("secrets-scan-allowed.approved.json");

type Path = z.input<typeof filePathSchema>;
/** A repo's files, by path: each one's text, or null where it can't be read. */
export type FakeFiles = Readonly<Record<Path, z.input<typeof fileTextSchema> | null>>;

export const pathOf = (path: Path): FilePath => filePathSchema.parse(path);

/** Git's list of `paths`, NUL after each, as `git ls-files -z` prints it. */
export const gitListOf = (paths: readonly Path[]) =>
  gitListSchema.parse(paths.map((path) => `${path}\0`).join(""));

const readOf = (files: FakeFiles, path: FilePath): FileRead => {
  const text = files[path];
  if (text === undefined) return { is: "gone" };
  return text === null ? { is: "failed" } : { is: "read", text: fileTextSchema.parse(text) };
};

/** The ports over `files`, git listing each of them, or `listed` in their place. */
export const fakeScan = (
  files: FakeFiles,
  listed: readonly Path[] | null = Object.keys(files),
): ScanPorts => ({
  gitList: () => Promise.resolve(listed === null ? null : gitListOf(listed)),
  read: (path) => Promise.resolve(readOf(files, path)),
});

type Matched = z.input<typeof plainTextSchema>;

/** The SHA-256 of `text`, as a row holds it. */
export const hashOf = (text: Matched) => sha256Of(new TextEncoder().encode(text));

/** A row of the list, as its file holds it: for `file`, the match `text`. */
export const rowOf = async (file: Path, text: Matched) => ({
  file,
  sha256: await hashOf(text),
  why: "prose, no secret",
  approved: "devalbo, 2026-12-20",
});

/** The list's text, holding `rows`. */
export const listOf = (...rows: readonly Awaited<ReturnType<typeof rowOf>>[]): FileText =>
  fileTextSchema.parse(JSON.stringify(rows));
