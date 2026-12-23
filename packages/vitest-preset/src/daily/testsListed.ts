import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { DAILY_KINDS, type KindName } from "./kinds.ts";

/** Every test there is, by its kind, from the JSON reports of runs that skipped every body (slice-031e). */

const words = (brand: string) => defaultBranded(brand, z.string()).schema();
/** What a report of Vitest's is read for. */
export const listedReportSchema = z.object({
  testResults: z.array(
    z.object({
      name: words("ReportedFile"),
      status: words("ReportedFileStatus"),
      message: words("ReportedMessage").optional(),
      assertionResults: z.array(
        z.object({ fullName: words("ReportedTest"), status: words("ReportedStatus") }),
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
export const listingFaults = (listed: readonly Listed[]): readonly string[] =>
  listed.flatMap(({ kind, report }) =>
    report.testResults.flatMap(({ name, status, message, assertionResults }) => [
      ...(status === "failed" ? [`${kind}: ${name} didn't load: ${message ?? ""}`] : []),
      ...assertionResults
        .filter((test) => test.status === "passed" || test.status === "failed")
        .map(({ fullName }) => `${kind}: ${fullName} was run`),
    ]),
  );

type Files = ListedReport["testResults"];
const testsIn = (files: Files): number =>
  files.reduce((sum, { assertionResults }) => sum + assertionResults.length, 0);

/** A file run by several projects, as a feature is on each store set, is there once for each: how many, and of how many. */
const headingOf = (kind: KindName | (typeof DAILY_KINDS)[number], files: Files): string => {
  const once = testsIn([...new Map(files.map((file) => [file.name, file])).values()]);
  const many = testsIn(files);
  return once === many
    ? `## ${kind}: ${many}`
    : `## ${kind}: ${many}, which are ${once}, some listed once for each project that has them`;
};

/** A heading and a count for each kind, in the daily's order, then each file with its tests; `from` is the repo's root. */
export const listingLines = (listed: readonly Listed[], from: string): readonly string[] =>
  DAILY_KINDS.flatMap((kind) => {
    const files = listed
      .filter((one) => one.kind === kind)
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
  });
