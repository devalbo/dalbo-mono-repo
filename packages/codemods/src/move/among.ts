import type { FolderPath, RepoPath } from "dalbo-limits";
import type { Answer } from "dalbo-version-control";
import type { Project, SourceFile } from "ts-morph";
import { type PackageAt, packageOf, packagesAt } from "#src/move/packages/packageAt.ts";
import type { Moved } from "#src/move/plan/moved.ts";
import type { Move, MovingAround } from "#src/moving.contract.ts";
import { isThere, pathOf } from "#src/workspace/project.ts";

/** What a move's worked out from: the workspace as it is, and what moves in it (slice-064b). */

/** The code there is, each file by its path. */
export type Sources = ReadonlyMap<RepoPath, SourceFile>;

export interface Workspace {
  readonly root: FolderPath;
  /** Every file there is, but those git ignores. */
  readonly files: readonly RepoPath[];
  /** Each that git keeps and that's gone from the disk, as a run that was stopped leaves one it had moved. */
  readonly gone: readonly RepoPath[];
  readonly sources: Sources;
  readonly packages: readonly PackageAt[];
  /** The package a path's in; none for one that's in none. */
  readonly homeOf: (path: RepoPath) => PackageAt | undefined;
}

export interface Among extends Workspace {
  readonly moves: readonly Move[];
  readonly moved: Moved;
}

export const workspaceAt = async (
  project: Project,
  { root, files }: MovingAround,
): Promise<Answer<Workspace>> => {
  const sources = new Map<RepoPath, SourceFile>(
    project.getSourceFiles().map((source) => [pathOf(root, source), source]),
  );
  const listed = await files();
  if (listed.is === "failed") return listed;
  const kept = listed.answer;
  const there = kept.filter((file) => isThere(root, file));
  const packages = packagesAt(root);
  const workspace: Workspace = {
    root,
    files: [...new Set([...there, ...sources.keys()])],
    gone: kept.filter((file) => !isThere(root, file)),
    sources,
    packages,
    homeOf: (path) => packageOf(packages, path),
  };
  return { is: "answered", answer: workspace };
};
