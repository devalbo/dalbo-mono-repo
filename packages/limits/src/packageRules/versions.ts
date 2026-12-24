import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import type { RepoPath } from "../report.ts";
import type { DependencyRange, Listed, Manifest } from "./manifest.ts";
import { LOCAL } from "./manifest.ts";

/** One version of each library in every package.json, the root's too (slice-023e; bfg's `one-version-each`, by hand). */

/** A package.json, and where it is. */
export interface ManifestAt {
  readonly at: RepoPath;
  readonly manifest: Manifest;
}

/** Everything a package.json depends on, each kind apart, as one may be in two. */
export const listedIn = (manifest: Manifest): readonly Listed[] => [
  manifest.dependencies,
  manifest.optionalDependencies,
  manifest.peerDependencies,
  manifest.devDependencies,
];

/** Each library at two versions or more: what they are, and where each is. */
export const versionLines = (manifests: readonly ManifestAt[]): readonly ShownWords[] => {
  const found = manifests.flatMap(({ at, manifest }) =>
    listedIn(manifest).flatMap((listed) =>
      Object.entries(listed)
        .filter(([, range]) => !LOCAL.test(range))
        .map(([name, range]) => ({ name, range, at })),
    ),
  );
  return [...Map.groupBy(found, ({ name }) => name)]
    .map(([name, uses]) => ({ name, ranges: Map.groupBy(uses, ({ range }) => range) }))
    .filter(({ ranges }) => ranges.size > 1)
    .map(({ name, ranges }) => {
      const each = [...ranges].map(
        ([range, uses]: readonly [DependencyRange, readonly { readonly at: RepoPath }[]]) =>
          `${range} in ${[...new Set(uses.map(({ at }) => at))].join(" and ")}`,
      );
      return shownWords(
        `✗ ${name} is at ${String(ranges.size)} versions: ${each.join("; ")}: give it one`,
      );
    });
};
