/** From bfg-mono-repo's tooling/scripts/src/closedSets/spelledOnce.ts at 7ce6e0de0. */
import { existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  closedSetListsIn,
  repeatedSetsIn,
  sourceFilesUnder,
} from "@brute-force-games/game-testing/sources";
import type { ClosedSetList, RepeatedSet } from "@brute-force-games/game-testing/sources";
import type { CheckReport } from "#src/catalog/check.ts";
import { readPackageRows } from "#src/packages/packageList.ts";
import { reasonWords } from "#src/parts.ts";
import { onTarget } from "#src/target.ts";
import type { Target } from "#src/target.ts";

/**
 * closed-sets-spelled-once (docs/checks/README.md): check C, once over the whole repo (the user,
 * 2026-10-31: "check C should run over whole repo - keep code hygiene high"). Each closed set is
 * spelled out once across every package's src, so a set two packages write each in full is found,
 * which a check per package can't see. game-testing/sources finds the lists and the repeats.
 */

const CHECK = "closed-sets-spelled-once";

const SPELLED_ONCE_USAGE = "usage: node tooling/scripts/bin/closedSetsOnce.ts <workspace folder>";

const placeOf = (
  root: string,
  { file, line }: { readonly file: string; readonly line: number },
): string => `${relative(root, file)}:${String(line)}`;

/**
 * Each list marked `distinct set:`, by place: a special case for the review after the migration
 * (the user, 2026-10-31: "and tracking distinct sets").
 */
const distinctLines = (root: string, lists: readonly ClosedSetList[]): readonly string[] =>
  lists
    .filter(({ distinct }) => distinct)
    .map((list) => `  distinct set (a special case): ${placeOf(root, list)}`);

/** The report on `lists` read from the repo at `root`: each set spelled out more than once. */
const spelledOnceReport = (
  root: string,
  lists: readonly ClosedSetList[],
  repeated: readonly RepeatedSet[],
): CheckReport => {
  const distinct = distinctLines(root, lists);
  if (repeated.length === 0) {
    return {
      passed: true,
      lines: [`${CHECK} ✓: each closed set spelled out once: ${String(lists.length)}`, ...distinct],
    };
  }
  return {
    passed: false,
    lines: [
      `${CHECK} ✗: closed sets spelled out more than once: ${String(repeated.length)}`,
      ...repeated.map(
        ({ members, at }) =>
          `  ${JSON.stringify(members.items)}: ${at.map((place) => placeOf(root, place)).join(", ")}`,
      ),
      ...distinct,
    ],
  };
};

const checkSpelledOnce = ({ root }: Target): CheckReport => {
  const rows = readPackageRows(root);
  if (rows.kind === "unusable") {
    return {
      passed: false,
      lines: rows.unusable.map(({ path, reason }) => `✗ ${path}: ${reasonWords(reason)}`),
    };
  }
  const sources = rows.value
    .filter((row) => row.src)
    .map(({ folder }) => join(root, folder, "src"))
    .filter((folder) => existsSync(folder))
    .flatMap((folder) => sourceFilesUnder(folder));
  const lists = sources.flatMap((source) => closedSetListsIn(source));
  return spelledOnceReport(root, lists, repeatedSetsIn(lists));
};

const spelledOnceRun = (argv: readonly string[], workingFolder: string): CheckReport => {
  const [workspace] = argv;
  return argv.length === 1 && workspace !== undefined
    ? onTarget(resolve(workingFolder, workspace), workingFolder, checkSpelledOnce)
    : { passed: false, lines: [SPELLED_ONCE_USAGE] };
};

export { SPELLED_ONCE_USAGE, spelledOnceRun };
