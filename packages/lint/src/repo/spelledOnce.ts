/** From bfg-mono-repo's tooling/scripts/src/closedSets/spelledOnce.ts at 7ce6e0de0. */
import { countsOf, shownWords } from "dalbo-brands";
import { unable, folderPathSchema } from "dalbo-limits";
import type { CheckReport, PortsAt } from "dalbo-limits";
import { closedSetListsIn, repeatedSetsIn } from "./closedSetLists.ts";
import type { ClosedSetList, ListPlace } from "./closedSetLists.ts";
import type { Argv } from "./syntaxCheck.ts";

/**
 * closed-sets-spelled-once, `node packages/lint/bin/closedSetsOnce.ts [<root>]` (slice-023e): each closed set is spelled
 * out once across every package's `src/`, so a set two packages write each in full is found, which a check per package
 * can't see.
 */

const CHECK = "closed-sets-spelled-once";

export const SPELLED_ONCE_USAGE = shownWords(
  "usage: node packages/lint/bin/closedSetsOnce.ts [<root>] [--json]",
);

/** A package's source: its tests write a set out to test it. */
const SOURCE = /^packages\/[^/]+\/src\/.+(?<!\.d)\.[cm]?tsx?$/u;

const placeOf = ({ file, line }: ListPlace) => `${file}:${String(line)}`;

/** The report on `lists`: each set spelled out more than once, then each that says it's distinct, by place. */
const spelledOnceReport = (lists: readonly ClosedSetList[]): CheckReport => {
  const repeated = repeatedSetsIn(lists);
  const distinct = lists
    .filter((list) => list.distinct)
    .map((list) => `  distinct set (a special case): ${placeOf(list)}`);
  const passed = repeated.length === 0;
  const said = passed
    ? [`${CHECK} ✓: each closed set spelled out once: ${String(lists.length)}`]
    : [
        ...repeated.map(
          ({ members, at }) =>
            `✗ ${JSON.stringify(members)}: ${at.map((place) => placeOf(place)).join(", ")}`,
        ),
        `${CHECK} ✗: ${String(repeated.length)} spelled out more than once: keep one and take the others from it, or, for a set that only happens to match, say \`distinct set: <why>\` in a comment above it`,
      ];
  return {
    exit: passed ? 0 : 1,
    lines: [...said, ...distinct].map((line) => shownWords(line)),
    counts: countsOf(
      repeated.flatMap(({ members, at }) =>
        at.map(({ file }) => ({ of: JSON.stringify(members), in: file })),
      ),
      false,
    ),
  };
};

export const spelledOnceRun = async (argv: Argv, portsAt: PortsAt): Promise<CheckReport> => {
  if (argv.length > 1) return unable([SPELLED_ONCE_USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const read = paths
    .filter((path) => SOURCE.test(path))
    .map((path) => {
      const text = readText(path);
      return { path, lists: text === null ? null : closedSetListsIn({ path, text }) };
    });
  const lists = read.flatMap((file) => file.lists ?? []);
  const unread = read.filter((file) => file.lists === null);
  if (read.length === 0) return unable([shownWords("✗ no package has any source: not judged")]);
  return unread.length > 0
    ? unable(unread.map(({ path }) => shownWords(`✗ ${path}: it couldn't be read as TypeScript`)))
    : spelledOnceReport(lists);
};
