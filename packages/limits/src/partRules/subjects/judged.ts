import type { SubjectRow, SubjectsJudged, UsedAcross } from "./subjects.contract.ts";

/** subject-uses' judging (slice-049c, Design 5): the files that one part uses of another and may not, once a pair, held to the pair's row. */

/** One part, and another that it uses. */
export type Pair = Pick<SubjectRow, "subject" | "uses">;

const isOf = ({ subject, uses }: Pair, { from, to }: UsedAcross): boolean =>
  from === subject && to === uses;

/** A pair's imports. */
export const importsOf = (pair: Pair, found: readonly UsedAcross[]): readonly UsedAcross[] =>
  found.filter((one) => isOf(pair, one));

/** The files a pair's imports are of, each once: the first import of each. */
export const filesOf = (pair: Pair, found: readonly UsedAcross[]): readonly UsedAcross[] => [
  ...new Map(
    importsOf(pair, found)
      .toReversed()
      .map((one) => [one.uses, one]),
  ).values(),
];

/** Each pair that's met, once. */
export const pairsIn = (found: readonly UsedAcross[]): readonly Pair[] => [
  ...new Map(found.map(({ from, to }) => [`${from} ${to}`, { subject: from, uses: to }])).values(),
];

const mostOf = ({ subject, uses }: Pair, rows: readonly SubjectRow[]) =>
  rows.find((row) => row.subject === subject && row.uses === uses)?.most ?? 0;

export const subjectsJudged: SubjectsJudged = ({ found }, rows) => ({
  over: pairsIn(found)
    .filter((pair) => filesOf(pair, found).length > mostOf(pair, rows))
    .flatMap((pair) => importsOf(pair, found)),
  under: rows.filter((row) => filesOf(row, found).length < row.most),
});
