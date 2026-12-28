import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type FolderPath, type RepoPath, repoPathSchema } from "dalbo-limits";

/** The workspace's own packages, by `pnpm-workspace.yaml` (slice-064a, Design 2): never the archive, a snapshot that isn't changed. */

/** One entry of its `packages:` list. */
const ENTRY = /^\s+-\s+["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?$/u;

/** The lines under `packages:`, till the next setting. */
const listedLines = (root: FolderPath) => {
  const lines = readFileSync(join(root, "pnpm-workspace.yaml"), "utf8").split(/\r?\n/u);
  const after = lines.slice(lines.indexOf("packages:") + 1);
  const next = after.findIndex((line) => /^\S/u.test(line));
  return next === -1 ? after : after.slice(0, next);
};

/** The folders an entry names: every one in a folder, for `packages/*`, or the one it is. */
const foldersFor = (root: FolderPath, glob: RepoPath): readonly RepoPath[] => {
  if (!glob.endsWith("/*")) return [glob];
  const holder = glob.slice(0, -2);
  return readdirSync(join(root, holder), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => repoPathSchema.parse(`${holder}/${entry.name}`))
    .toSorted();
};

export const packageFolders = (root: FolderPath): readonly RepoPath[] =>
  listedLines(root)
    .map((line) => ENTRY.exec(line)?.groups ?? {})
    .flatMap(({ glob }) => glob ?? [])
    .filter((glob) => !glob.startsWith("archive/"))
    .flatMap((glob) => foldersFor(root, repoPathSchema.parse(glob)))
    .filter((folder) => existsSync(join(root, folder, "package.json")));
