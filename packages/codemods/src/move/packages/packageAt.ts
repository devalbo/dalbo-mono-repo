import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { type FolderPath, type RepoPath, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { Text } from "#src/sweeps/code.ts";
import { packageFolders } from "#src/workspace/packageFolders.ts";
import { isUnder } from "#src/workspace/project.ts";

/** The workspace's packages, by what a move asks of each: its name, what it gives other packages, and what it depends on (slice-064b, Design 5). */

/** A package as another names it, `dalbo-messages`, or one of its entries, `./made`. */
export const moduleNameSchema = nonEmptyFreeText("a module's name");
export type ModuleName = Inferred<typeof moduleNameSchema>;
/** Which version of one, as `package.json` has it. */
export const versionSchema = defaultBranded("VersionWanted", z.string()).schema();

const versionsSchema = z.record(moduleNameSchema, versionSchema).default({});
/** An entry's file: a path, or one for each condition, as `types`. */
const entrySchema = z.union([repoPathSchema, z.record(moduleNameSchema, repoPathSchema)]);
export const manifestSchema = z.object({
  name: moduleNameSchema.optional(),
  exports: z.union([repoPathSchema, z.record(moduleNameSchema, entrySchema)]).optional(),
  dependencies: versionsSchema,
  devDependencies: versionsSchema,
});
export type Manifest = Inferred<typeof manifestSchema>;

export interface PackageAt {
  readonly folder: RepoPath;
  readonly manifest: Manifest;
  /** Its `package.json`, as it's written. */
  readonly text: Text;
  /** What it gives, by the name it's asked for, `.` or `./made`, each with its file. */
  readonly entries: ReadonlyMap<ModuleName, RepoPath>;
}

const MAIN = moduleNameSchema.parse(".");

type Entry = readonly [ModuleName, RepoPath];

const entriesOf = (folder: RepoPath, given: Manifest["exports"]): readonly Entry[] => {
  if (given === undefined) return [];
  const byName = typeof given === "string" ? { [MAIN]: given } : given;
  return Object.entries(byName).flatMap(([name, to]) =>
    (typeof to === "string" ? [to] : Object.values(to)).map((file): Entry => [
      moduleNameSchema.parse(name),
      repoPathSchema.parse(posix.join(folder, file)),
    ]),
  );
};

export const packageJsonOf = (folder: RepoPath): RepoPath =>
  repoPathSchema.parse(posix.join(folder, "package.json"));

const packageAt = (root: FolderPath, folder: RepoPath): PackageAt => {
  const text = readFileSync(join(root, packageJsonOf(folder)), "utf8");
  const manifest = manifestSchema.parse(JSON.parse(text));
  return { folder, manifest, text, entries: new Map(entriesOf(folder, manifest.exports)) };
};

export const packagesAt = (root: FolderPath): readonly PackageAt[] =>
  packageFolders(root).map((folder) => packageAt(root, folder));

/** The package a path's in; none for one that's in none. */
export const packageOf = (packages: readonly PackageAt[], path: RepoPath): PackageAt | undefined =>
  packages.find(({ folder }) => isUnder(path, folder));
