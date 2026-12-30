import type { RepoPath } from "dalbo-limits";
import type { Among } from "#src/move/among.ts";
import { type ListMoved, listsMoved } from "#src/move/lists/rows.ts";
import { type ManifestChanged, packagesChanged } from "#src/move/packages/changed.ts";
import { linesFor } from "#src/move/packages/gives.ts";
import type { Worked } from "#src/move/workedOut.ts";
import type { Text } from "#src/sweeps/code.ts";
import { type Edit, pieceWith } from "#src/sweeps/edits.ts";

/** Each file's text once everything's moved, by where it is now, and nothing's saved (slice-064b). */

export interface Changes {
  readonly packages: readonly ManifestChanged[];
  readonly lists: readonly ListMoved[];
  /** By where each is now. An entry that isn't there yet is made. */
  readonly texts: ReadonlyMap<RepoPath, Text>;
}

/** A file, and what it'll have. */
type Written = readonly [RepoPath, Text];

/** An edit, and the file it's in. */
interface EditIn {
  readonly file: RepoPath;
  readonly edit: Edit;
}

const withWords = (text: Text, edits: readonly EditIn[]): Text =>
  pieceWith(
    text,
    { from: 0, to: text.length },
    edits.map(({ edit }) => edit),
  );

/** What's rewritten in the code: imports, and what an entry gives now. */
const codeWritten = ({ decided, given }: Worked, { sources }: Among): readonly Written[] => {
  const changing = Map.groupBy(
    decided.flatMap(({ edit, import: { file } }): readonly EditIn[] =>
      edit === null ? [] : [{ file, edit }],
    ),
    ({ file }) => file,
  );
  const giving = Map.groupBy(given, ({ entry }) => entry.file);
  return [...new Set([...changing.keys(), ...giving.keys()])].map((file): Written => {
    const text = withWords(sources.get(file)?.getFullText() ?? "", changing.get(file) ?? []);
    return [file, [text, ...linesFor(giving.get(file) ?? [], sources)].join("")];
  });
};

export const changesFor = (worked: Worked, among: Among): Changes => {
  const packages = packagesChanged(worked, among);
  const lists = listsMoved(among);
  const texts = new Map<RepoPath, Text>([
    ...codeWritten(worked, among),
    ...packages.flatMap(({ file, text }): readonly Written[] =>
      text === null ? [] : [[file, text]],
    ),
    ...lists.map(({ list, text }): Written => [list, text]),
  ]);
  return { packages, lists, texts };
};
