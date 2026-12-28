import { dirname, join, normalize, relative } from "node:path";
import { repoPathSchema } from "dalbo-limits";
import { namedFolderSchema, type ReachedBy } from "./importsByName.contract.ts";

/** Where an import goes, by a dot or by its package's name for it: the one way a rule of ours finds out (slice-051, Design 4). */

/** A path on disk or in the repo, as whoever asks has it. */
type Path = ReturnType<typeof join>;
/** What an import says after `from`. */
export type Source = Parameters<ReachedBy>[1] | Path;

const BY_NAME = new RegExp(`^#(?:${namedFolderSchema.options.join("|")})/.`, "u");

/** The package's folder a file is in, `packages/<name>`, the nearest over it; null for one in none, as the root's own. */
const packageOver = (file: Path): Path | null =>
  /^(?:.*\/)?packages\/[^/]+(?=\/)/u.exec(file)?.[0] ?? null;

/** The path `source` reaches from `file`, on disk or in the repo; null where it leaves the file's package, or names another. */
export const reachedFrom = (file: Path, source: Source): Path | null => {
  const folder = packageOver(file);
  if (BY_NAME.test(source)) return folder === null ? null : join(folder, source.slice(1));
  if (!source.startsWith(".")) return null;
  const reached = normalize(join(dirname(file), source));
  return folder !== null && relative(folder, reached).startsWith("..") ? null : reached;
};

export const reachedBy: ReachedBy = (from, source) => {
  const reached = reachedFrom(from, source);
  return reached === null ? null : repoPathSchema.parse(reached);
};
