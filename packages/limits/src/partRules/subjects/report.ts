import { countsOf, type ShownWords, shownWords } from "dalbo-brands";
import { type CheckReport, failing, passing, type RepoPath, unable } from "#src/report.ts";
import { filesOf, importsOf, type Pair, pairsIn, subjectsJudged } from "./judged.ts";
import { LIST_FILE } from "./list.ts";
import type { SubjectRow, SubjectsLookedAt, UsedAcross } from "./subjects.contract.ts";

/** What subject-uses says, and counts (slice-049c, Designs 3 to 6). */

const FOLDER = "packages/limits/src/partRules/subjects";
const HOLDS_AT = `HOLDS, in ${FOLDER}/holds.ts`;

const nobodysLine = (file: RepoPath) =>
  shownWords(`✗ ${file}: nobody's, so what it may use isn't decided: name its part in ${HOLDS_AT}`);
const goneLine = (path: RepoPath) =>
  shownWords(
    `✗ ${path}: no file is held by this path: take it out of ${HOLDS_AT}, or of PROGRAMS, in ${FOLDER}/subjects.contract.ts`,
  );
const passedOnLine = ({ file, line, uses, from, to }: UsedAcross) =>
  shownWords(
    `✗ ${file}:${String(line)}: gives on ${uses}, which is of ${to}, and ${from} may not use it: whoever takes it from here would be counted wrong, so have them take it from there`,
  );

/** `19 files of stores`. */
const filesSaid = ({ length }: ReturnType<typeof filesOf>, of: Pair["uses"]) =>
  `${String(length)} file${length === 1 ? "" : "s"} of ${of}`;

/** A pair over its row: which of them is new can't be known, so each import is said. */
const overLines = (pair: Pair, over: readonly UsedAcross[], rows: readonly SubjectRow[]) => {
  const { subject, uses } = pair;
  const most = rows.find((row) => row.subject === subject && row.uses === uses)?.most;
  const past = most === undefined ? "with no row in" : `past the ${String(most)} of`;
  return [
    `✗ ${subject} uses ${filesSaid(filesOf(pair, over), uses)}, ${past} ${LIST_FILE}: what two parts need goes to the ground, or the program hands it over`,
    ...importsOf(pair, over).map(
      ({ file, line, uses: used }) => `  ${file}:${String(line)}: uses ${used}`,
    ),
  ].map((line) => shownWords(line));
};
const underLine = ({ subject, uses, most }: SubjectRow, found: readonly UsedAcross[]) =>
  shownWords(
    `✗ ${subject} uses ${filesSaid(filesOf({ subject, uses }, found), uses)}, below the ${String(most)} of ${LIST_FILE}: \`pnpm lists:today\` lowers it`,
  );

/** Each file used, once a pair, as every checker's counts are: by the pair, in the file that's used. */
const countsIn = (found: readonly UsedAcross[]) =>
  countsOf(
    pairsIn(found).flatMap((pair) =>
      filesOf(pair, found).map(({ from, to, uses }) => ({ of: `${from} uses ${to}`, in: uses })),
    ),
    true,
  );

/**
 * What stops the counting: a file that's nobody's, or that gives on what it may not use. What they use would go uncounted, and a row that
 * `lists:today` lowered by it would need an approval to go back up. So there are no counts then, and no verdict.
 */
const notCounted = ({ nobodys, passedOn, gone }: SubjectsLookedAt): readonly ShownWords[] =>
  nobodys.length + passedOn.length === 0
    ? []
    : [
        ...nobodys.map((file) => nobodysLine(file)),
        ...passedOn.map((one) => passedOnLine(one)),
        ...gone.map((path) => goneLine(path)),
        shownWords(
          "subject-uses ✗: not counted till each file is a part's, and none gives on another's",
        ),
      ];

export const subjectsReport = (
  looked: SubjectsLookedAt,
  rows: readonly SubjectRow[],
  files: readonly RepoPath[],
): CheckReport => {
  const stopped = notCounted(looked);
  if (stopped.length > 0) return unable(stopped);
  const { found, gone } = looked;
  const { over, under } = subjectsJudged(looked, rows);
  const wrong = [pairsIn(over), under, gone].flat().length;
  const counts = countsIn(found);
  const many = `${String(files.length)} files`;
  if (wrong === 0)
    return passing(
      shownWords(
        `subject-uses ✓: ${many}, ${String(counts.length)} used by a part that may not, in ${String(rows.length)} pairs, each as its row has it`,
      ),
      counts,
    );
  const lines = [
    ...gone.map((path) => goneLine(path)),
    ...pairsIn(over).flatMap((pair) => overLines(pair, over, rows)),
    ...under.map((row) => underLine(row, found)),
    shownWords(`subject-uses ✗: ${String(wrong)} to put right, of ${many}`),
  ];
  return failing(lines, counts);
};
