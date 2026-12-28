/** From bfg-mono-repo's tooling/scripts/src/packages/conventionCheck.ts at 7ce6e0de0. */
import {
  countsInOrder,
  countsOf,
  type Inferred,
  nonEmptyFreeText,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { type CheckReport, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import { type ConventionFinding, tsconfigPartSchema } from "./conventionFindings.ts";
import {
  conventionTaskSchema,
  type TaskDifference,
  taskRunsSchema,
} from "./conventions.contract.ts";

/**
 * config-by-convention's list, config-conventions.approved.json: each way a package differs with devalbo's word, and why.
 * A finding with no row fails, and so does a row nothing needs any more, so the list only goes down.
 */

export const LIST_FILE = repoPathSchema.parse("config-conventions.approved.json");

const why = nonEmptyFreeText("why a package's config differs from the conventions");
const approvedBy = nonEmptyFreeText("the words approving it, whose and when");

const conventionRowSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("tsconfig"),
    folder: filePathSchema,
    part: tsconfigPartSchema,
    why,
    approvedBy,
  }),
  z.strictObject({
    kind: z.literal("task"),
    folder: filePathSchema,
    task: conventionTaskSchema,
    /** What it runs in place of the rest's, or null where it hasn't the task. */
    runs: taskRunsSchema.nullable(),
    why,
    approvedBy,
  }),
]);
export type ConventionRow = Inferred<typeof conventionRowSchema>;

export const conventionListSchema = z.strictObject({ rows: z.array(conventionRowSchema) });
export type ConventionList = Inferred<typeof conventionListSchema>;

/** The words that approve a list as it's first made. */
export const approvedBySchema = approvedBy;
export type ApprovedBy = Inferred<typeof approvedBySchema>;

const runsOf = (differs: TaskDifference) => (differs.is === "not-there" ? null : differs.runs);

const approves = (row: ConventionRow, finding: ConventionFinding) => {
  if (row.folder !== finding.folder) return false;
  if (row.kind === "tsconfig") return finding.kind === "tsconfig" && row.part === finding.part;
  return (
    finding.kind === "task" &&
    row.task === finding.differs.task &&
    row.runs === runsOf(finding.differs)
  );
};

const rowWords = (row: ConventionRow) => {
  if (row.kind === "tsconfig") return `${row.folder}'s ${row.part}`;
  return row.runs === null
    ? `${row.folder} having no ${row.task}`
    : `${row.folder}'s ${row.task} as \`${row.runs}\``;
};

/** The findings no row approves, the rows nothing needs, and any there twice. */
interface HeldTo {
  readonly refused: readonly ConventionFinding[];
  readonly unneeded: readonly ConventionRow[];
  readonly twice: readonly ConventionRow[];
}
export const heldTo = (
  findings: readonly ConventionFinding[],
  { rows }: ConventionList,
): HeldTo => ({
  refused: findings.filter((finding) => !rows.some((row) => approves(row, finding))),
  unneeded: rows.filter((row) => !findings.some((finding) => approves(row, finding))),
  twice: rows.filter(
    (row, at) => rows.findIndex((other) => rowWords(other) === rowWords(row)) !== at,
  ),
});

/** What a finding is counted as: the option, or the task. */
const countedAs = (finding: ConventionFinding) => {
  if (finding.kind === "tests" || finding.kind === "names") return finding.kind;
  return finding.kind === "tsconfig" ? `tsconfig/${finding.part}` : `task/${finding.differs.task}`;
};
/** Tests that nothing runs, and a folder's name, may have no row: they're put right. */
const mayBeApproved = ({ kind }: ConventionFinding) => kind === "tsconfig" || kind === "task";

/** Each finding, let by or not; where none may have a row, none's asked for. */
export const countsIn = (findings: readonly ConventionFinding[]): CheckReport["counts"] =>
  countsInOrder(
    [true, false].flatMap((needsApproval) =>
      countsOf(
        findings
          .filter((finding) => mayBeApproved(finding) === needsApproval)
          .map((finding) => ({ of: countedAs(finding), in: finding.folder })),
        needsApproval,
      ),
    ),
  );

/** What a run judged: the packages, what it found, and what it didn't judge, which is said either way. */
export interface JudgedBy {
  readonly folders: readonly ConventionFinding["folder"][];
  readonly findings: readonly ConventionFinding[];
  readonly notes: readonly ShownWords[];
}

const rowLines = ({ unneeded, twice }: HeldTo): readonly ShownWords[] => [
  ...unneeded.map((row) =>
    shownWords(
      `✗ ${LIST_FILE} approves ${rowWords(row)}, and it doesn't differ there any more: take its row out`,
    ),
  ),
  ...twice.map((row) =>
    shownWords(`✗ ${LIST_FILE} approves ${rowWords(row)} twice: take one of its rows out`),
  ),
];

/** A run's report. */
export const conventionsReport = (
  { folders, findings, notes }: JudgedBy,
  list: ConventionList,
): CheckReport => {
  const held = heldTo(findings, list);
  const { refused, unneeded, twice } = held;
  const passed = refused.length + unneeded.length + twice.length === 0;
  const many = `${String(folders.length)} package${folders.length === 1 ? "" : "s"}`;
  return {
    exit: passed ? 0 : 1,
    counts: countsIn(findings),
    lines: [
      ...refused.map(({ words }) => words),
      ...rowLines(held),
      ...notes,
      shownWords(
        passed
          ? `config-by-convention ✓: ${many}, set up alike but for the ${String(list.rows.length)} approved`
          : `config-by-convention ✗: ${String(refused.length)} refused, ${String(unneeded.length)} no longer needed, of ${many}`,
      ),
    ],
  };
};

/** The row each finding would have, none for one that may have none. */
const rowsFor = (
  findings: readonly ConventionFinding[],
  words: ApprovedBy,
): readonly ConventionRow[] =>
  findings.flatMap((finding) => {
    const given = { folder: finding.folder, why: "there as the list was made", approvedBy: words };
    if (finding.kind === "tests" || finding.kind === "names") return [];
    return [
      conventionRowSchema.parse(
        finding.kind === "tsconfig"
          ? { ...given, kind: "tsconfig", part: finding.part }
          : {
              ...given,
              kind: "task",
              task: finding.differs.task,
              runs: runsOf(finding.differs),
            },
      ),
    ];
  });

/** The list with the rows nothing needs taken out; or, where there's none yet, made of what's there, by `words`. */
export const listToday = (
  findings: readonly ConventionFinding[],
  list: ConventionList | null,
  words: ApprovedBy | null,
): ConventionList | null => {
  if (list === null) return words === null ? null : { rows: rowsFor(findings, words) };
  const { unneeded } = heldTo(findings, list);
  return { rows: list.rows.filter((row) => !unneeded.includes(row)) };
};
