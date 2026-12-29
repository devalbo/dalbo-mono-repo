import type { PackageName } from "#src/limitsApproved/check.ts";
import { type RepoPath, repoPathSchema } from "#src/report.ts";
import type { PackageUse, PartList, PartRule, PartTable } from "./parts.contract.ts";

/** Which uses go against the table, by file and package (slice-063, Design 2 and 4). */

/** One file, and one package. */
export interface Pair {
  readonly file: RepoPath;
  readonly uses: PackageName;
}
export type NamedUse = Exclude<PackageUse, { readonly is: "untold" }>;

export const samePair = (one: Pair, other: Pair): boolean =>
  one.file === other.file && one.uses === other.uses;

/** The row with the longest folder that holds a file; null where none does. */
export const rowFor = (file: RepoPath, { parts }: PartTable): PartRule | null =>
  parts
    .filter(({ folder }) => file.startsWith(`${folder}/`))
    .toSorted((one, other) => other.folder.length - one.folder.length)[0] ?? null;

/** Every use of a package by its name that its file's row doesn't allow. */
export const againstTable = (found: readonly PackageUse[], table: PartTable): readonly NamedUse[] =>
  found
    .filter((use) => use.is !== "untold")
    .filter(({ file, uses }) => rowFor(file, table)?.uses.includes(uses) === false);

/** Each pair once, in the order met. */
export const pairsOf = (uses: readonly Pair[]): readonly Pair[] =>
  uses
    .filter((use, at) => uses.findIndex((other) => samePair(use, other)) === at)
    .map(({ file, uses: name }) => ({ file, uses: name }));

/** The list's rows, a package at a time. */
export const pairsListed = ({ files }: PartList): readonly Pair[] =>
  Object.entries(files).flatMap(([file, packages]) =>
    packages.map((uses) => ({ file: repoPathSchema.parse(file), uses })),
  );
