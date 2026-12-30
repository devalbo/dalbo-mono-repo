import type { Inferred } from "dalbo-brands";
import type { Need } from "#src/move/imports/decided.ts";
import type { PackageChanged } from "./changed.ts";
import { type ModuleName, type PackageAt, versionSchema } from "./packageAt.ts";

/** What each package comes to depend on (slice-064b, Design 5). */

export interface Depends {
  readonly name: ModuleName;
  readonly in: PackageChanged["dependsOn"][number]["in"];
  readonly ours: boolean;
  readonly version: Inferred<typeof versionSchema>;
}

const OURS = versionSchema.parse("workspace:*");

/** The version its old package has. None where that hasn't it either: it's one the root has for them all. */
const versionOf = ({ on, ours, from }: Need): Depends["version"] | undefined =>
  ours ? OURS : (from?.manifest.dependencies[on] ?? from?.manifest.devDependencies[on]);

/** Whether a package has it already, as it's needed: what its code runs can't be a `devDependency`. */
const isHad = ({ manifest }: PackageAt, on: ModuleName, inCode: boolean): boolean =>
  on in manifest.dependencies || (!inCode && on in manifest.devDependencies);

/** One package's need of another, by all that need it there: its tests alone, or its code too. */
const dependsFor = (needs: readonly Need[]): readonly Depends[] => {
  const inCode = needs.some((each) => each.inCode);
  return needs.slice(0, 1).flatMap((need) => {
    const { by, on: name, ours } = need;
    const version = versionOf(need);
    return version === undefined || isHad(by, name, inCode)
      ? []
      : [{ name, ours, version, in: inCode ? "dependencies" : "devDependencies" }];
  });
};

export const dependsIn = (by: PackageAt, needs: readonly Need[]): readonly Depends[] =>
  [
    ...Map.groupBy(
      needs.filter((each) => each.by === by),
      ({ on }) => on,
    ).values(),
  ]
    .flatMap((each) => dependsFor(each))
    .toSorted((one, other) => one.name.localeCompare(other.name));
