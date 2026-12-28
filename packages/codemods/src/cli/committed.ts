import { type RepoPath, repoPathSchema } from "dalbo-limits";
import type { Text } from "#src/sweeps/code.ts";

/** Two letters and a space, then the path: ` M packages/a.ts`. */
const BEFORE_PATH = 3;

/** What git's asked of these files, so that one ignored or not known to it is told of too, each by itself. */
export const statusAsked = (files: readonly RepoPath[]): readonly Text[] => [
  "status",
  "--porcelain",
  "-z",
  "--no-renames",
  "--untracked-files=all",
  "--ignored",
  "--",
  ...files,
];

/** The paths `git status --porcelain -z` told of: each with changes not committed, or that git doesn't know or ignores (slice-064a, Design 4). */
export const toldByStatus = (printed: Text): readonly RepoPath[] =>
  printed
    .split("\0")
    .filter((entry) => entry !== "")
    .map((entry) => repoPathSchema.parse(entry.slice(BEFORE_PATH)));
