import { type CheckResult, type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";
import { type Count, LISTS, type PackageKnown } from "./approvedLists.ts";
import type { Row } from "./listRows.ts";

/**
 * A result held to its checker's approved list (slice-023h, Design 12): what needs approval adds up to each row, or, where a row has no
 * count, each thing found has a row and each row finds something. What's read of each list is approvedLists.ts'.
 */

/** One row's two sides: how many were counted, and what its rows say; the same number, or no fewer than the rows that say none. */
const sidesOf = (found: readonly Count[], rows: readonly Row[]) => {
  const many = found.reduce((sum, count) => sum + count.many, 0);
  const says = rows.reduce((sum, one) => sum + (one.says ?? 1), 0);
  const byThing = rows.some((one) => one.says === null);
  return { many, says, agree: byThing ? many >= says : many === says };
};

const listText = fileTextSchema.transform((text) => z.json().parse(JSON.parse(text)));

/** Where a passed result and its checker's list disagree, naming the row and both sides; where it has no list, what needs a row of one. */
export const disagreements = (
  result: Pick<CheckResult, "checker" | "counts">,
  readText: (file: FilePath) => FileText | null,
  packages: readonly PackageKnown[],
): readonly ShownWords[] => {
  const held = LISTS.find(({ checker }) => checker === result.checker);
  if (held === undefined)
    return result.counts
      .filter(({ needsApproval }) => needsApproval)
      .map((count) =>
        shownWords(
          `${count.of} in ${count.in} needs approval, and no list of ${result.checker}'s is known here`,
        ),
      );
  const { file, rows, rowOf } = held;
  const text = readText(file);
  // Two of them may not be there, and allow nothing then.
  const byName = Map.groupBy(
    text === null ? [] : rows.parse(listText.parse(text)),
    ({ name }) => name,
  );
  const counts = Map.groupBy(
    result.counts.filter(({ needsApproval }) => needsApproval),
    (count) => rowOf(count, packages),
  );
  return [...new Set([...counts.keys(), ...byName.keys()])].flatMap((name) => {
    const { many, says, agree } = sidesOf(counts.get(name) ?? [], byName.get(name) ?? []);
    const allowed = says === 0 ? `no row in ${file}` : `${file} has ${String(says)}`;
    return agree ? [] : [shownWords(`${name}: ${String(many)} counted, and ${allowed}`)];
  });
};
