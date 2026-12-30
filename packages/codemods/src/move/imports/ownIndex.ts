import type { SourceFile } from "ts-morph";
import type { RepoPath } from "dalbo-limits";
import type { CodeName } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import type { PackageAt } from "#src/move/packages/packageAt.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { Edit } from "#src/sweeps/edits.ts";
import { pathOf } from "#src/workspace/project.ts";
import { type Import, reworded, type Taken } from "./given.ts";
import { wordsFor } from "./reached.ts";

/** An import that comes to be of its own package's index, which gives that file in turn: each name is taken from the file that has it (slice-064b, Design 4). */

type Named = Extract<Taken, { readonly is: "names" }>;

/** The import, where its file will be, and the index it's of. */
export interface OfOwnIndex {
  readonly each: Import;
  readonly at: RepoPath;
  readonly home: PackageAt;
  readonly index: RepoPath;
}
export interface FromFiles {
  readonly edit: Edit | null;
  /** Whether some of it's still of the index, since the file that has it can't be told. */
  readonly ownIndex: boolean;
}

/** Whether an entry gives what other files have, and isn't only a file that's an entry. */
export const isIndex = (source: SourceFile | undefined): boolean =>
  source?.getExportDeclarations().some((each) => each.hasModuleSpecifier()) === true;

/** The one file of the package that has the name an index gives, by that name; null where there's none, or more. */
const fileWith = (name: CodeName, { home, index }: OfOwnIndex, among: Among): RepoPath | null => {
  const { root, sources, moved, homeOf } = among;
  const givenAs = (file: RepoPath) => sources.get(file)?.getExportedDeclarations().get(name) ?? [];
  const declared = givenAs(index);
  const files = new Set(declared.map((each) => pathOf(root, each.getSourceFile())));
  const [was] = files;
  if (was === undefined || files.size > 1 || was === index) return null;
  const own = givenAs(was);
  const file = moved.get(was) ?? was;
  return homeOf(file) === home && declared.every((each) => own.includes(each)) ? file : null;
};

const written = ({ before, after }: Named, texts: readonly Text[], words: Text): Text =>
  `${before}{ ${texts.join(", ")} } from ${JSON.stringify(words)}${after}`;

/** An import for each file that has some of its names, in the place of the one. */
const parted = (taken: Named, of: OfOwnIndex, among: Among): FromFiles => {
  const { at, home, index, each } = of;
  const parts = [...Map.groupBy(taken.names, ({ name }) => fileWith(name, of, among) ?? index)];
  const ownIndex = parts.some(([file]) => file === index);
  const [first, ...more] = parts.map(([file, names]) => ({
    words: wordsFor(at, file, home),
    texts: names.map(({ text }) => text),
  }));
  if (first === undefined || more.length === 0)
    return { edit: reworded(each, first?.words ?? wordsFor(at, index, home)), ownIndex };
  const lines = [first, ...more].map(({ texts, words }) => written(taken, texts, words));
  return { edit: { ...taken.whole, text: lines.join("\n") }, ownIndex };
};

export const fromFiles = (of: OfOwnIndex, among: Among): FromFiles => {
  const { at, home, index, each } = of;
  return each.taken.is === "names"
    ? parted(each.taken, of, among)
    : { edit: reworded(each, wordsFor(at, index, home)), ownIndex: true };
};
