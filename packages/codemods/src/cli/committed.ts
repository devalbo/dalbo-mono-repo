import { type RepoPath, repoPathSchema } from "dalbo-limits";

/** Two letters and a space, then the path: ` M packages/a.ts`. */
const BEFORE_PATH = 3;

/** The paths `git status --porcelain -z` told of: each with changes not committed, or that git doesn't know or ignores (slice-064a, Design 4). */
export const toldByStatus = (printed: unknown): readonly RepoPath[] =>
  String(printed)
    .split("\0")
    .filter((entry) => entry !== "")
    .map((entry) => repoPathSchema.parse(entry.slice(BEFORE_PATH)));
