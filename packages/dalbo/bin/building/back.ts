import type { FilePath } from "dalbo-facts";
import type { Build } from "#src/workspace/shipped/build.contract.ts";
import type { BuildName, CameOf, InUse } from "#src/workspace/shipped/builtHere.contract.ts";
import { goneBack } from "#src/workspace/shipped/builds/kept.ts";
import { buildNamed, inUseNow, notUsed, writeList } from "./list.ts";
import { DIST, inside, now } from "./places.ts";
import { tried } from "./trial.ts";

/** `pnpm dalbo:build --back`: those before the one in use tried, the newest first, and the first that runs put in use (slice-045d, Design 7). It removes nothing. */

interface Runs {
  readonly name: BuildName;
  readonly build: Build;
  readonly folder: FilePath;
}

const ifItRuns = (name: BuildName): Runs | null => {
  const folder = inside(DIST, name);
  const build = buildNamed(name);
  return build === null || tried(folder, build) !== null ? null : { name, build, folder };
};

/** The first of them that runs; none after it is tried. */
const firstThatRuns = (names: readonly BuildName[]): Runs | null => {
  for (const name of names) {
    const runs = ifItRuns(name);
    if (runs !== null) return runs;
  }
  return null;
};

const putBack = (list: InUse, { name, build, folder }: Runs): CameOf => {
  const back = goneBack(list, new Set([name]), now());
  if (back === null) return notUsed({ because: "none-before" });
  writeList(back);
  return { is: "used", build, folder };
};

export const wentBack = (): CameOf => {
  const list = inUseNow();
  const before = list === null ? [] : list.builds.slice(0, -1).toReversed();
  if (list === null || before.length === 0) return notUsed({ because: "none-before" });
  const runs = firstThatRuns(before);
  return runs === null ? notUsed({ because: "none-before-runs" }) : putBack(list, runs);
};
