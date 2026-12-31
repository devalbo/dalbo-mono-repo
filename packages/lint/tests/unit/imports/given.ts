import {
  type FileText,
  fileTextSchema,
  folderPathSchema,
  type RepoPath,
  repoPathSchema,
} from "dalbo-limits";
import { answers } from "dalbo-version-control/shared-test";
import { vi } from "vitest";
import type { ByNamePorts, Conflict } from "#src/imports/command.ts";
import type { MergedFile } from "#src/imports/importsByName.contract.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";

/** A repo and a merge, stood in for `pnpm imports:by-name`. */

type Written = ReturnType<FileText["trim"]>;
/** A file's text in the merge's base, in ours and in theirs. */
interface Versions {
  readonly base: Written;
  readonly ours: Written;
  readonly theirs: Written;
}
export const textOf = (text: Written): FileText => fileTextSchema.parse(text);
export const pathOf = (path: Written): RepoPath => repoPathSchema.parse(path);

/** Its three versions, each at the path the file is at now. */
export const inConflict = (file: Written, { base, ours, theirs }: Versions): Conflict => {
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

/** Two that say the same are settled: enough to tell that all three were written by name first. */
const merged = (ours: FileText, base: FileText, theirs: FileText): MergedFile =>
  ours === base
    ? { is: "settled", text: theirs }
    : {
        is: "still-in-conflict",
        text: textOf(`<<<<<<< ours\n${ours}\n=======\n${theirs}\n>>>>>>> theirs`),
      };

/** The file as git's merge leaves it, by its own names for the two sides. */
export const leftByGit = ({ base, ours, theirs }: Versions): Written =>
  merged(textOf(ours), textOf(base), textOf(theirs))
    .text.replace("<<<<<<< ours", "<<<<<<< HEAD")
    .replace(">>>>>>> theirs", ">>>>>>> main:its/old/path.ts");

/** The ports over `files`, each one that writes a `vi.fn`, with whatever `given` has in place of them. */
export const portsOver = (
  files: Parameters<typeof repoOf>[0],
  given: Partial<ByNamePorts>,
): ByNamePorts => ({
  ...repoOf(files, "lists")(folderPathSchema.parse(".")),
  writeText: vi.fn<ByNamePorts["writeText"]>(),
  format: vi.fn<ByNamePorts["format"]>(() => null),
  formatText: (_file, text) => textOf(`${text.trim()}\n`),
  conflicts: () => answers(null),
  mergeFile: (ours, base, theirs) => answers(merged(ours, base, theirs)),
  add: vi.fn<ByNamePorts["add"]>(() => answers(null)),
  ...given,
});
