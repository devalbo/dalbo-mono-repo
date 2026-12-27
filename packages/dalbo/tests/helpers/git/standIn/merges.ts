import { readFileSync, writeFileSync } from "node:fs";
import { chmod, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
} from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";

/**
 * What the stand-in git of `view conflicts`' scenarios holds (slice-048), in a file of its own folder: each branch's commit,
 * `main`'s among them, and which files two commits conflict in.
 */
const mergesSchema = z.strictObject({
  branches: z.array(z.strictObject({ branch: branchNameSchema, at: commitSchema })),
  conflicts: z.array(
    z.strictObject({ onto: commitSchema, head: commitSchema, files: z.array(filePathSchema) }),
  ),
});
export type Merges = z.infer<typeof mergesSchema>;

export const MAIN: BranchName = branchNameSchema.parse("main");
const PROCESS = join(import.meta.dirname, "mergesProcess.ts");
const heldIn = (folder: FilePath) => join(folder, "merges.json");

export const readMerges = (folder: FilePath): Merges =>
  mergesSchema.parse(JSON.parse(readFileSync(heldIn(folder), "utf8")));

export const writeMerges = (folder: FilePath, merges: Merges): void => {
  writeFileSync(heldIn(folder), JSON.stringify(merges));
};

/** `merges` with `branch` at a commit, wherever it was. */
export const branchAt = (merges: Merges, branch: BranchName, at: Commit): Merges => ({
  ...merges,
  branches: [...merges.branches.filter((each) => each.branch !== branch), { branch, at }],
});

/** The commit `branch` is at; null, it isn't there. */
export const commitAt = ({ branches }: Merges, branch: BranchName): Commit | null =>
  branches.find((each) => each.branch === branch)?.at ?? null;

/** A folder with the stand-in as `git`, to be put first on the `PATH`: no branch in it yet. */
export const standInMerges = async (): Promise<FilePath> => {
  const folder = filePathSchema.parse(tempFolder("dalbo-stand-in-merges-"));
  writeMerges(folder, { branches: [], conflicts: [] });
  const git = join(folder, "git");
  await writeFile(git, `#!/bin/sh\nexec "${process.execPath}" "${PROCESS}" "${folder}" "$@"\n`);
  await chmod(git, 0o755);
  return folder;
};
