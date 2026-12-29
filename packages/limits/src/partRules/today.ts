import { type ShownWords, shownWords } from "dalbo-brands";
import { againstTable, type Pair, pairsListed, pairsOf, samePair } from "./against.ts";
import { LIST_FILE } from "./list.ts";
import type { PackageUse, PartList, PartTable } from "./parts.contract.ts";
import { partListSchema } from "./parts.contract.ts";

/**
 * `--today` (slice-063, Design 4): the list with what's gone taken out, and nothing put in. A row moved on a branch is lost where the other
 * side of the list was taken whole, so what was taken out is said beside what isn't listed, and the uses in all before and after.
 */

export interface Today {
  readonly list: PartList;
  readonly lines: readonly ShownWords[];
}

const without = (these: readonly Pair[], those: readonly Pair[]): readonly Pair[] =>
  these.filter((one) => !those.some((other) => samePair(one, other)));

export const listToday = (
  found: readonly PackageUse[],
  table: PartTable,
  list: PartList,
): Today => {
  const now = pairsOf(againstTable(found, table));
  const listed = pairsListed(list);
  const gone = without(listed, now);
  const left = Map.groupBy(without(listed, gone), ({ file }) => file);
  const files = Object.fromEntries(
    [...left].map(([file, pairs]) => [file, pairs.map(({ uses }) => uses)]),
  );
  return {
    list: partListSchema.parse({ ...list, files }),
    lines: [
      `${LIST_FILE}: ${String(listed.length - gone.length)} uses, ${String(listed.length)} before`,
      ...gone.map(({ file, uses }) => `taken out: ${file}, ${uses}`),
      ...without(now, listed).map(({ file, uses }) => `not listed: ${file}, ${uses}`),
    ].map((line) => shownWords(line)),
  };
};
