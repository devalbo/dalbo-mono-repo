import {
  type FileText,
  fileTextSchema,
  folderPathSchema,
  type RepoPath,
  repoPathSchema,
} from "dalbo-limits";
import { vi } from "vitest";
import type { ByNamePorts, Conflict } from "#src/imports/command.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";

/** A repo and a merge, stood in for `pnpm imports:by-name`. */

type Written = Parameters<typeof fileTextSchema.parse>[0];
export const textOf = (text: Written): FileText => fileTextSchema.parse(text);
export const pathOf = (path: Written): RepoPath => repoPathSchema.parse(path);

/** Its three versions, each at the path the file is at now. */
export const inConflict = (file: Written, [base, ours, theirs]: readonly Written[]): Conflict => {
  const path = pathOf(file);
  return {
    file: path,
    versions: {
      base: { path, text: textOf(base) },
      ours: { path, text: textOf(ours) },
      theirs: { path, text: textOf(theirs) },
    },
  };
};

/** The ports over `files`, each one that writes a `vi.fn`, with whatever `given` has in place of them. */
export const portsOver = (
  files: Parameters<typeof repoOf>[0],
  given: Partial<ByNamePorts>,
): ByNamePorts => ({
  ...repoOf(files)(folderPathSchema.parse(".")),
  writeText: vi.fn<ByNamePorts["writeText"]>(),
  format: vi.fn<ByNamePorts["format"]>(() => null),
  formatText: (_file, text) => textOf(`${text.trim()}\n`),
  conflicts: () => null,
  // Two that say the same are settled: enough to tell that all three were written by name first.
  mergeFile: (ours, base, theirs) =>
    ours === base
      ? { is: "settled", text: theirs }
      : { is: "still-in-conflict", text: textOf(`<<<<<<< ${ours}`) },
  add: vi.fn<ByNamePorts["add"]>(),
  ...given,
});
