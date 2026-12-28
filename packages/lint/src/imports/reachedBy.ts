import { dirname, join, normalize, relative } from "node:path";
import { repoPathSchema } from "dalbo-limits";
import type { RepoPath } from "dalbo-limits";
import type { ReachedBy } from "./importsByName.contract.ts";

/** Where an import goes, by a dot or by its package's name for it: the one way a rule of ours finds out (slice-051, Design 4). */

/** A path on disk or in the repo, as whoever asks has it. */
type Path = ReturnType<typeof join>;
/** What an import says after `from`. */
export type Source = Parameters<ReachedBy>[1] | Path;

const BY_NAME = /^#(?:src|tests|shared-test|bin)\/./u;

/** The path `source` reaches from `file`, both of the package at `folder`; null where it leaves the package, or names another. */
export const reachedIn = (folder: Path, file: Path, source: Source): Path | null => {
  if (BY_NAME.test(source)) return join(folder, source.slice(1));
  if (!source.startsWith(".")) return null;
  const reached = normalize(join(dirname(file), source));
  return relative(folder, reached).startsWith("..") ? null : reached;
};

/** The folder of the package `file` is in; the root's own, for one in none. */
const packageOver = (file: RepoPath): Path => /^packages\/[^/]+/u.exec(file)?.[0] ?? ".";

export const reachedBy: ReachedBy = (from, source) => {
  const reached = reachedIn(packageOver(from), from, source);
  return reached === null ? null : repoPathSchema.parse(reached);
};
