import type { RepoPath } from "dalbo-limits";
import { repoPathSchema } from "dalbo-limits";
import type { Move } from "#src/moving.contract.ts";
import { isUnder } from "#src/workspace/project.ts";

/** Which files move, and where each goes (slice-064b, Design 4). */

/** Each file that moves, by where it is, with where it goes. */
export type Moved = ReadonlyMap<RepoPath, RepoPath>;

type Going = readonly [RepoPath, RepoPath];

const goesTo = (file: RepoPath, { from, to }: Move): RepoPath =>
  repoPathSchema.parse(`${to}${file.slice(from.length)}`);

/** By the longest `from` it's under: a folder may move, and a file in it go somewhere else. */
const moveFor = (file: RepoPath, moves: readonly Move[]): Move | undefined =>
  moves
    .filter(({ from }) => isUnder(file, from))
    .toSorted((one, other) => other.from.length - one.from.length)[0];

export const movedBy = (moves: readonly Move[], files: readonly RepoPath[]): Moved =>
  new Map(
    files.flatMap((file): readonly Going[] => {
      const move = moveFor(file, moves);
      return move === undefined ? [] : [[file, goesTo(file, move)]];
    }),
  );
