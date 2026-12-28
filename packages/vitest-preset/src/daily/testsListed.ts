import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { writtenTagSchema } from "#src/tags/tags.contract.ts";
import { DAILY_RUNS, type DailyRun } from "./checksOf.ts";
import type { KindName } from "./kinds.ts";

/** Every test there is, by its kind, from the JSON reports of runs that skipped every body (slice-031e). */

const statusSchema = defaultBranded("ReportedStatus", z.string()).schema();
/** The repo's root, taken off each file it lists. */
export const listedFromSchema = defaultBranded("ListedFrom", z.string().min(1)).schema();
type ListedFrom = Inferred<typeof listedFromSchema>;
/** What a report of Vitest's is read for. */
export const listedReportSchema = z.object({
  testResults: z.array(
    z.object({
      name: defaultBranded("ReportedFile", z.string()).schema(),
      status: defaultBranded("ReportedFileStatus", z.string()).schema(),
      message: defaultBranded("ReportedMessage", z.string()).schema().optional(),
      assertionResults: z.array(
        z.object({
          fullName: defaultBranded("ReportedTest", z.string()).schema(),
          status: statusSchema,
          tags: z.array(writtenTagSchema).default([]),
        }),
      ),
    }),
  ),
});
export type ListedReport = Inferred<typeof listedReportSchema>;

/** A kind's report, and the package it's of. */
export interface Listed {
  readonly kind: KindName;
  readonly report: ListedReport;
}

/** What's wrong with a listing: a file that didn't load has no tests in it, and a body that ran wasn't to. */
export const listingFaults = (listed: readonly Listed[]): readonly ShownWords[] =>
  listed
    .flatMap(({ kind, report }) =>
      report.testResults.flatMap(({ name, status, message, assertionResults }) => [
        ...(status === "failed" ? [`${kind}: ${name} didn't load: ${message ?? ""}`] : []),
        ...assertionResults
          .filter((test) => test.status === "passed" || test.status === "failed")
          .map(({ fullName }) => `${kind}: ${fullName} was run`),
      ]),
    )
    .map((line) => shownWords(line));

type Files = ListedReport["testResults"];
const testsIn = (files: Files) => files.flatMap(({ assertionResults }) => assertionResults).length;

/** A file run by several projects, as a feature is on each store set, is there once for each: how many, and of how many. */
const headingOf = (kind: DailyRun, files: Files) => {
  const once = testsIn([...new Map(files.map((file) => [file.name, file])).values()]);
  const many = testsIn(files);
  return once === many
    ? `## ${kind}: ${many}`
    : `## ${kind}: ${many}, which are ${once}, some listed once for each project that has them`;
};

/** A heading and a count for each kind, in the daily's order, then each file with its tests; `from` is the repo's root. */
export const listingLines = (listed: readonly Listed[], from: ListedFrom): readonly ShownWords[] =>
  DAILY_RUNS.flatMap((kind) => {
    const files = listed
      .filter((one) => String(one.kind) === String(kind))
      .flatMap(({ report }) => report.testResults)
      .toSorted((a, b) => (a.name < b.name ? -1 : 1));
    return [
      headingOf(kind, files),
      ...files.flatMap(({ name, assertionResults }) => [
        `${name.replace(`${from}/`, "")}: ${assertionResults.length}`,
        ...assertionResults.map(({ fullName }) => `  ${fullName}`),
      ]),
      "",
    ];
  }).map((line) => shownWords(line));

interface LoadedSaid {
  readonly passed: boolean;
  readonly lines: readonly ShownWords[];
}
/** What a check says of kinds it only loads: how many tests each has, or what's wrong, one that has none among it. */
export const loadedSaid = (kinds: readonly KindName[], listed: readonly Listed[]): LoadedSaid => {
  const many = kinds.map((kind) => ({
    kind,
    tests: testsIn(
      listed.filter((one) => one.kind === kind).flatMap(({ report }) => report.testResults),
    ),
  }));
  const faults = [
    ...listingFaults(listed),
    ...many
      .filter(({ tests }) => tests === 0)
      .map(({ kind }) => shownWords(`${kind}: no test was found`)),
  ];
  return faults.length > 0
    ? { passed: false, lines: faults.map((line) => shownWords(`✗ ${line}`)) }
    : {
        passed: true,
        lines: [
          shownWords(
            `tests-load ✓: ${many.map(({ kind, tests }) => `${kind}, ${String(tests)} tests`).join("; ")}`,
          ),
        ],
      };
};
