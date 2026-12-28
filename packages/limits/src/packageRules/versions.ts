import { shownWords } from "dalbo-brands";
import type { RepoPath } from "#src/report.ts";
import type { DependencyRange, Listed, Manifest } from "./manifest.ts";
import { LOCAL } from "./manifest.ts";
import type { Refusal } from "./refusal.ts";

/** One version of each library in every package.json, the root's too (slice-023e; bfg's `one-version-each`, by hand). */

/** A package.json, and the folder it's in: the root's is `.`. */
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

const folderSaid = (at: RepoPath) => (at === "." ? "the root" : at);

/** Each library at two versions or more: what they are, and where each is. It's counted at the root, as it's no one package's. */
export const versionsRefused = (manifests: readonly ManifestAt[]): readonly Refusal[] => {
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
          `${range} in ${[...new Set(uses.map(({ at }) => folderSaid(at)))].join(" and ")}`,
      );
      return {
        of: `versions of ${name}`,
        in: ".",
        line: shownWords(
          `✗ ${name} is at ${String(ranges.size)} versions: ${each.join("; ")}: give it one`,
        ),
      };
    });
};
