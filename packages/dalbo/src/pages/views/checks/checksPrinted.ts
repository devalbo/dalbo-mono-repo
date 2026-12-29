import { type ShownWords, shownWords } from "dalbo-brands";
import type { Timestamp } from "dalbo-facts";
import { ago } from "#src/pages/views/ago.ts";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import type { ChecksOf, SuiteOpen, WorkersCount } from "./checks.contract.ts";
import type { CheckNamed } from "./checksNamed.ts";

/** `view checks` in words (slice-046f1): a line a check, the longest running first, then the workers in use, then what has gone. */

const NOTHING = "-";

export const workersOf = (suites: readonly SuiteOpen[]): WorkersCount =>
  suites.reduce((total, { workers }) => total + workers, 0);
const counting = (many: WorkersCount, one: ShownWords) =>
  `${String(many)} ${one}${many === 1 ? "" : "s"}`;
const CHECK = shownWords("check");
const SUITE = shownWords("suite");
const WORKER = shownWords("worker");

/** Its suites with no workers yet, and how long the first of them has waited. */
const waitingSaid = ({ suites }: CheckNamed, now: Timestamp) => {
  const waiting = suites
    .filter(({ workers }) => workers === 0)
    .toSorted((one, other) => one.askedAt.localeCompare(other.askedAt));
  const [first] = waiting;
  return first === undefined
    ? NOTHING
    : `${counting(waiting.length, SUITE)}, ${ago(first.askedAt, now)}`;
};

const columnsAt = (now: Timestamp): readonly Column<CheckNamed>[] => [
  { head: "CHECK", flush: "left", cell: ({ command }) => command },
  { head: "WHOSE", flush: "left", cell: ({ whose }) => whose ?? NOTHING },
  { head: "SLICE", flush: "left", cell: ({ name }) => name },
  { head: "SINCE", flush: "left", cell: ({ since }) => ago(since, now) },
  { head: "WORKERS", flush: "left", cell: ({ suites }) => String(workersOf(suites)) },
  { head: "WAITING", flush: "left", cell: (check) => waitingSaid(check, now) },
  { head: "FOR", flush: "left", cell: ({ runFor }) => runFor ?? NOTHING },
];

const FREED = "the next suite to ask frees them, or pnpm workers:tidy";
const goneSaid = (many: WorkersCount, what: ShownWords, workers: WorkersCount) => {
  const have = `${counting(many, what)} ${many === 1 ? "has" : "have"} gone without a word`;
  const its = many === 1 ? "its" : "theirs";
  return workers === 0
    ? have
    : `${have}, and ${counting(workers, WORKER)} ${workers === 1 ? "is" : "are"} still down as ${its}: ${FREED}`;
};

export interface ChecksToPrint {
  readonly there: readonly CheckNamed[];
  /** Whole checks that have gone. */
  readonly gone: readonly CheckNamed[];
  /** Suites that have gone, of checks that are there. */
  readonly lost: readonly SuiteOpen[];
  /** Every check's there, those not typed too. */
  readonly workersInUse: WorkersCount;
  readonly workersInAll: WorkersCount;
  readonly typed: readonly ChecksOf[];
}

const thereSaid = (
  { there, typed, workersInUse, workersInAll }: ChecksToPrint,
  now: Timestamp,
): ShownWords => {
  if (there.length === 0)
    return shownWords(
      typed.length === 0 ? "no check is running" : `no check of ${typed.join(" or ")} is running`,
    );
  const longestFirst = there.toSorted((one, other) => one.since.localeCompare(other.since));
  const table = tableOf(columnsAt(now), longestFirst);
  return shownWords(`${table}\n${String(workersInUse)} of ${String(workersInAll)} workers in use`);
};

export const checksPrinted = (checks: ChecksToPrint, now: Timestamp): ShownWords => {
  const { gone, lost } = checks;
  const goneSuites = gone.flatMap(({ suites }) => suites);
  return shownWords(
    [
      thereSaid(checks, now),
      ...(gone.length === 0 ? [] : [goneSaid(gone.length, CHECK, workersOf(goneSuites))]),
      ...(lost.length === 0 ? [] : [goneSaid(lost.length, SUITE, workersOf(lost))]),
    ].join("\n"),
  );
};
