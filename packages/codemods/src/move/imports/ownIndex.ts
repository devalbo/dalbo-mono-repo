import type { RepoPath } from "dalbo-limits";
import type { CodeName } from "#src/codemod.contract.ts";
import type { Sources, Workspace } from "#src/move/among.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { Edit } from "#src/sweeps/edits.ts";
import { pathOf } from "#src/workspace/project.ts";
import type { Import, Taken } from "./given.ts";

/** An import of what an index gives, name by name: which file has each, and the import written again where they part (slice-064b, Design 4). */

type Named = Extract<Taken, { readonly is: "names" }>;

/** Whether an entry gives what other files have, and isn't only a file that's an entry. */
export const isIndex = (file: RepoPath, sources: Sources): boolean =>
  sources
    .get(file)
    ?.getExportDeclarations()
    .some((each) => each.hasModuleSpecifier()) === true;

/** The one file, of whichever package, that has the name an index gives, by that name; null where there's none, or more, or it's the index's own. */
export const fileWith = (
  name: CodeName,
  index: RepoPath,
  { root, sources }: Pick<Workspace, "root" | "sources">,
): RepoPath | null => {
  const givenAs = (file: RepoPath) => sources.get(file)?.getExportedDeclarations().get(name) ?? [];
  const declared = givenAs(index);
  const files = new Set(declared.map((each) => pathOf(root, each.getSourceFile())));
  const [file] = files;
  if (file === undefined || files.size > 1 || file === index) return null;
  const own = givenAs(file);
  return declared.every((each) => own.includes(each)) ? file : null;
};

/** Some of an import's names, and what they're imported of now, in its quotes. */
export interface Part {
  readonly names: Named["names"];
  readonly of: Text;
}

const written = ({ before, after }: Named, of: Text, parts: readonly Part[]): Text => {
  const texts = parts.flatMap(({ names }) => names.map(({ text }) => text));
  return `${before}{ ${texts.join(", ")} } from ${of}${after}`;
};

/** An import for each place its names come from, where the one was; null where it's as it is. */
export const parted = (each: Import, taken: Named, parts: readonly Part[]): Edit | null => {
  const byPlace = [...Map.groupBy(parts, ({ of }) => of)];
  const [first, ...more] = byPlace;
  if (first === undefined || (more.length === 0 && first[0] === JSON.stringify(each.words)))
    return null;
  return more.length === 0
    ? { ...each.piece, text: first[0] }
    : { ...taken.whole, text: byPlace.map(([of, its]) => written(taken, of, its)).join("\n") };
};
