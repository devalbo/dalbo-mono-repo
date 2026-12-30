import { shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { addedUp } from "#src/recording/trouble/addedUp.ts";
import { reportSchema, type TroubleRow } from "#src/recording/trouble/trouble.contract.ts";
import {
  type AddedUpWithKilled,
  type BothAddedUp,
  type KilledReport,
  killedReportSchema,
  type KilledRow,
  killedRowSchema,
} from "./killed.contract.ts";

/** The reports of both kinds added up: those of killed commands by their command alone, since nothing's known of how long they had a lock (slice-062g, Design 10). */

/** A killed command's report, and its file. */
interface Filed {
  readonly file: FilePath;
  readonly report: KilledReport;
}

/** By their files' names, which begin with when it had the lock: the last is the latest. */
const rowsOf = (filed: readonly Filed[]): readonly KilledRow[] =>
  [...Map.groupBy(filed, ({ report }) => report.command)]
    .map(([command, each]) =>
      killedRowSchema.parse({
        command,
        reports: each.length,
        latest: each.map(({ file }) => file).reduce((one, next) => (next > one ? next : one)),
      }),
    )
    .toSorted(
      (one, other) => other.reports - one.reports || (one.command < other.command ? -1 : 1),
    );

export const bothAddedUp: AddedUpWithKilled = (files) => {
  const read = [...files].map(([file, report]) => ({
    file,
    report,
    killed: killedReportSchema.safeParse(report).data ?? null,
  }));
  const others = read.filter(({ killed }) => killed === null);
  return {
    ...addedUp(
      new Map(
        others.map(({ file, report }) => [file, reportSchema.safeParse(report).data ?? null]),
      ),
    ),
    killed: rowsOf(
      read.flatMap(({ file, killed }) => (killed === null ? [] : [{ file, report: killed }])),
    ),
  };
};

/** A row of either kind as the table has it: of a killed command, neither how long nor who held the lock is known. */
export interface Shown extends Omit<TroubleRow, "longestMs"> {
  readonly longestMs: TroubleRow["longestMs"] | null;
}

const KILLED = shownWords("killed");

export const shownOf = ({ rows, killed }: BothAddedUp): readonly Shown[] => [
  ...rows,
  ...killed.map(({ command, reports, latest }) => ({
    trouble: KILLED,
    command,
    reports,
    longestMs: null,
    heldMost: null,
    heldMostBy: null,
    worst: latest,
  })),
];
