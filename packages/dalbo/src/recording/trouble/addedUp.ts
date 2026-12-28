import { shownWords } from "dalbo-brands";
import { durationMsSchema, type FilePath } from "dalbo-facts";
import type { AddedUp, Report, Trouble, TroubleRow } from "./trouble.contract.ts";

/** A time's reports added up, by trouble and command (slice-033d, Design 10). */

/** A report's trouble, and the file it's in. */
interface Told {
  readonly file: FilePath;
  readonly report: Report;
  readonly trouble: Trouble;
}

/** How long a trouble was: its own time where it has one; for a refusal, that lock's longest wait; for any other, the command's. */
const longOf = ({ report, trouble }: Told): TroubleRow["longestMs"] => {
  if (trouble.is === "waited-long" || trouble.is === "held-too-long") return trouble.ms;
  if (trouble.is !== "lock-refused") return report.tookMs;
  const waits = report.waits.filter(({ lock }) => lock === trouble.lock);
  return durationMsSchema.parse(Math.max(0, ...waits.map(({ waitedMs }) => waitedMs)));
};

/** The one in most of the reports, each report counting it once; of two in as many, the first by name; null where there's none. */
const most = <T extends TroubleRow["command"] | NonNullable<TroubleRow["heldMost"]>>(
  inEach: readonly ReadonlySet<T>[],
): T | null => {
  const all = Map.groupBy(
    inEach.flatMap((each) => [...each]),
    (name) => name,
  );
  const [first] = [...all].toSorted(
    ([one, ones], [other, others]) => others.length - ones.length || (one < other ? -1 : 1),
  );
  return first?.[0] ?? null;
};

const holdersIn = ({ waits }: Report) =>
  waits.flatMap(({ seen }) => seen.map((each) => each.holder));

const rowOf = (told: readonly Told[]): readonly TroubleRow[] => {
  const [worst] = told.toSorted((one, other) => longOf(other) - longOf(one));
  if (worst === undefined) return [];
  const reports = [...new Map(told.map(({ file, report }) => [file, report])).values()];
  const holders = reports.map((report) => holdersIn(report));
  return [
    {
      trouble: shownWords(worst.trouble.is),
      command: worst.report.command,
      reports: reports.length,
      longestMs: longOf(worst),
      heldMost: most(holders.map((each) => new Set(each.flatMap(({ clanker }) => clanker ?? [])))),
      heldMostBy: most(holders.map((each) => new Set(each.map(({ command }) => command)))),
      worst: shownWords(worst.file),
    },
  ];
};

export const addedUp: AddedUp = (files) => {
  const told = [...files].flatMap(([file, report]) =>
    report === null ? [] : report.troubles.map((trouble) => ({ file, report, trouble })),
  );
  const byBoth = Map.groupBy(told, ({ report, trouble }) =>
    JSON.stringify([trouble.is, report.command]),
  );
  return {
    rows: [...byBoth.values()]
      .flatMap((each) => rowOf(each))
      .toSorted((one, other) => other.reports - one.reports || other.longestMs - one.longestMs),
    notRead: [...files.values()].filter((report) => report === null).length,
  };
};
