import { type CheckResult, shownWords } from "dalbo-brands";
import { type CheckReport, failing, type FileText, passing, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { List, PackageKnown } from "#src/counts/approvedLists.ts";
import { approvedListSchema } from "#src/counts/held/listsHeld.contract.ts";
import { word } from "#src/counts/listRows.ts";
import { type Bring, jsonText, notBrought } from "./brought.ts";
import { newToday, partsSchema, type RowToday, rowToday } from "./rowToday.ts";

/** A list brought to what its check counted, by the counts its `--json` gives: for any whose rows say no more than a count (slice-047d, Design 7). */

const rowsSchema = z.looseObject({ rows: z.array(partsSchema) });
const aboveSchema = approvedListSchema.omit({ rows: true });
/** naked-types' files that have to have them, each with a row too. */
const forGoodSchema = z.looseObject({ forGood: z.array(z.looseObject({ file: word })) });

/** What's known of a list: how it's read, its text, and what its check counted. */
export interface CountedList {
  readonly list: List;
  readonly text: FileText;
  readonly counts: CheckResult["counts"];
  readonly packages: readonly PackageKnown[];
}

/** Each row at its count, then what has none. */
const rowsToday = (
  { list, text, counts, packages }: CountedList,
  approval: Bring["approval"],
): readonly RowToday[] => {
  const rows = list.rows.parse(JSON.parse(text));
  const { rows: parts } = rowsSchema.parse(JSON.parse(text));
  const byName = Map.groupBy(
    counts.filter(({ needsApproval }) => needsApproval),
    (count) => list.rowOf(count, packages),
  );
  const names = new Set(rows.map(({ name }) => name));
  const listed = parts.flatMap((each, at) =>
    rows
      .slice(at, at + 1)
      .map((row) => rowToday({ parts: each, row }, byName.get(row.name) ?? [], approval)),
  );
  const unlisted = [...byName].filter(([name]) => !names.has(name));
  return [
    ...listed,
    ...unlisted.map(([name, some]) => newToday(list, { name, counts: some, packages }, approval)),
  ];
};

/** What's beside the rows, a file for good gone with its row. */
const besideOf = (text: FileText, files: readonly ReturnType<typeof word.parse>[]) => {
  const json = aboveSchema.parse(JSON.parse(text));
  const forGood = forGoodSchema.safeParse(json).data?.forGood;
  return forGood === undefined
    ? json
    : { ...json, forGood: forGood.filter(({ file }) => files.includes(file)) };
};

export const countedToday = (
  counted: CountedList,
  { approval, write }: Pick<Bring, "approval" | "write">,
): CheckReport => {
  const { list, text, counts } = counted;
  const today = rowsToday(counted, approval);
  const wouldRise = today.flatMap((one) => one.wouldRise);
  if (wouldRise.length > 0)
    return failing([...wouldRise, notBrought(repoPathSchema.parse(list.file), true)], counts);
  const rows = today.flatMap(({ parts }) => parts);
  const files = rows.flatMap(({ file }) => file ?? []);
  write(jsonText({ ...besideOf(text, files), rows }));
  return passing(shownWords(`${list.file}: ${String(rows.length)} rows`), counts);
};
