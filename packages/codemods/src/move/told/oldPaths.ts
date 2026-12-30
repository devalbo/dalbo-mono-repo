import { posix } from "node:path";
import type { RepoPath } from "dalbo-limits";
import type { Among } from "#src/move/among.ts";
import type { Text } from "#src/sweeps/code.ts";
import { isUnder } from "#src/workspace/project.ts";

/** Whether a line says an old path, from the root, from the folder the packages are in, or from its package where the line's in that package (slice-064b, Design 10). */

/** A path in words: not the end of a longer one, and with nothing more of its last name. */
const said = (path: Text): RegExp =>
  new RegExp(
    `(?<![\\w-]|[\\w-]/)${path.replaceAll(/[.$+()[\]]/gu, String.raw`\$&`)}(?![\\w-])`,
    "gu",
  );

/** Every way a file may say one of the old paths. */
export const oldPathsFor = (
  moves: Among["moves"],
  file: RepoPath,
  homeOf: Among["homeOf"],
): readonly RegExp[] =>
  moves.flatMap(({ from }) => {
    const home = homeOf(from);
    const inIt = home !== undefined && isUnder(file, home.folder);
    const fromHolder = from.split("/").slice(1).join("/");
    // A file at the root is in no such folder, and an empty path is said everywhere.
    return [
      said(from),
      ...(fromHolder === "" ? [] : [said(fromHolder)]),
      ...(inIt ? [said(posix.relative(home.folder, from))] : []),
    ];
  });
