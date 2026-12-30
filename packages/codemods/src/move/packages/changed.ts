import type { Inferred } from "dalbo-brands";
import type { RepoPath } from "dalbo-limits";
import type { Among } from "#src/move/among.ts";
import type { Worked } from "#src/move/workedOut.ts";
import type { packageChangedSchema } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { dependsIn } from "./dependsOn.ts";
import { manifestText } from "./manifestText.ts";
import { type PackageAt, packageJsonOf } from "./packageAt.ts";

/** What a move does in each package's `package.json` and its entries (slice-064b, Design 5). */

export type PackageChanged = Inferred<typeof packageChangedSchema>;

export interface ManifestChanged {
  readonly told: PackageChanged;
  readonly file: RepoPath;
  /** Null where only an entry's file changes. */
  readonly text: Text | null;
}

/** Each file that comes from another package to a place that's an entry by itself. */
const entriesTo = (by: PackageAt, { moved, homeOf }: Among): PackageChanged["entries"] => {
  const come = new Set([...moved].filter(([from]) => homeOf(from) !== by).map(([, to]) => to));
  return [...by.entries]
    .filter(([, file]) => come.has(file))
    .map(([entry, file]) => ({ entry, file }));
};

const changedIn = (by: PackageAt, { decided, given }: Worked, among: Among): ManifestChanged => {
  const needs = decided.flatMap((each) => each.needs);
  const depends = dependsIn(by, needs);
  const gives = given.filter((each) => each.by === by);
  const entries = gives.map(({ entry }) => entry);
  return {
    file: packageJsonOf(by.folder),
    text: manifestText(by, { depends, entries, moved: among.moved }),
    told: {
      package: by.folder,
      dependsOn: depends.map(({ name, in: list, ours }) => ({ name, in: list, ours })),
      entries: entriesTo(by, among),
      gives: gives.map(({ name, usedBy }) => ({ name, usedBy })),
    },
  };
};

/** Those where something does. */
export const packagesChanged = (worked: Worked, among: Among): readonly ManifestChanged[] =>
  among.packages
    .map((by) => changedIn(by, worked, among))
    .filter(({ told, text }) => text !== null || told.entries.length > 0 || told.gives.length > 0);
