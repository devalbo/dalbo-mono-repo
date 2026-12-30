import type { RepoPath } from "#src/report.ts";
import { type Holds, PROGRAMS, type Subject } from "./subjects.contract.ts";

/** Whose each file is, by the paths that name one (slice-049c, Design 3). */

/** A path, and whose what it holds is. */
export interface Held {
  readonly path: RepoPath;
  readonly subject: Subject;
}

/** The program's paths, and every other's, together. */
export const everyHeld = (holds: Holds): readonly Held[] => [
  ...PROGRAMS.map((path): Held => ({ path, subject: "program" })),
  ...holds,
];

const isIn = (file: RepoPath, { path }: Held): boolean =>
  file === path || file.startsWith(`${path}/`);

/** What holds a file: the longest path it's in; null where none is. */
export const heldBy = (file: RepoPath, held: readonly Held[]): Held | null =>
  held
    .filter((one) => isIn(file, one))
    .toSorted((one, other) => other.path.length - one.path.length)[0] ?? null;
