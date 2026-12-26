import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import type { PackageName } from "../limitsApproved/check.ts";
import type { PackageRule } from "./rules.ts";

/**
 * Packages that use each other in a ring (slice-023e; bfg's `no-dependency-cycle`), by `uses` alone: dalbo-brands and
 * dalbo-vitest-preset need each other for their tests, by `devDependencies`, which PACKAGE_RULES allows by name.
 */

/** The way from the last of `path` back to its first, by what each uses; none where there's none. */
const ringFrom = (
  path: readonly PackageName[],
  usesOf: ReadonlyMap<PackageName, readonly PackageName[]>,
): readonly PackageName[] => {
  const [first] = path;
  for (const next of path.slice(-1).flatMap((last) => usesOf.get(last) ?? [])) {
    if (next === first) return [...path, next];
    const ring = path.includes(next) ? [] : ringFrom([...path, next], usesOf);
    if (ring.length > 0) return ring;
  }
  return [];
};

/**
 * A ring from each package that comes first by name in one. Of two that share a package, one may go unsaid till the other is
 * put right; with any ring there, there's a line.
 */
export const ringLines = (rules: readonly PackageRule[]): readonly ShownWords[] => {
  const usesOf = new Map(rules.map(({ name, uses }) => [name, uses]));
  const rings = [...usesOf.keys()]
    .map((name) => ringFrom([name], usesOf))
    .filter((ring) => ring.length > 0 && ring.toSorted()[0] === ring[0]);
  return rings.map((ring) =>
    shownWords(
      `✗ a ring in PACKAGE_RULES: ${ring.join(" → ")}: one of them has to stop using the next`,
    ),
  );
};
