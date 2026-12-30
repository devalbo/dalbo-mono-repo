import { type ShownWords, shownWords } from "dalbo-brands";
import { FACT_TYPES, factTypeNameSchema, type HeldStore, type OldRow } from "dalbo-facts";
import { rowWords } from "#src/commands/signed/faultsFound.ts";

/** What `facts migrate` says of rows that some stores had and others hadn't (slice-062h, Design 9). */

/** Of a list, how many are said by name. */
const NAMED = 3;

/** The first three as they are, then how many more. */
export const firstOfThem = (lines: readonly ShownWords[]): readonly ShownWords[] => {
  const more = lines.length - NAMED;
  return more > 0 ? [...lines.slice(0, NAMED), shownWords(`and ${String(more)} more`)] : lines;
};

export const oldRowWords = ({ type, id, fields }: OldRow): ShownWords =>
  rowWords(factTypeNameSchema.parse(type), fields, id);

/** How many of each kind: most first, and two with as many in the order dalbo lists its kinds, so the line is the same each time. */
const kindsIn = (rows: readonly OldRow[]): ShownWords => {
  const many = FACT_TYPES.map((type) => ({
    type,
    count: rows.filter((row) => row.type === type).length,
  }));
  return shownWords(
    many
      .filter(({ count }) => count > 0)
      .toSorted((one, other) => other.count - one.count)
      .map(({ type, count }) => `${String(count)} ${type}`)
      .join(", "),
  );
};

/** The rows `store` lacked and has now: none, nothing said. */
export const filledWords = (store: HeldStore, rows: readonly OldRow[]): readonly ShownWords[] => {
  if (rows.length === 0) return [];
  const many = rows.length === 1 ? "1 row" : `${String(rows.length)} rows`;
  const them = rows.length === 1 ? "it" : "them";
  return [
    shownWords(`${store} lacked ${many} the others had, and has ${them} now: ${kindsIn(rows)}`),
    ...firstOfThem(rows.map((row) => oldRowWords(row))),
  ];
};
