import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { freeText } from "dalbo-brands";
import { z } from "zod";
import { CHECK_LIST } from "#src/daily/checkList.contract.ts";
import type { CheckRow } from "#src/daily/checkWords.contract.ts";
import { type CheckRows, CHECK_ROWS, checkRowsSchema } from "#src/daily/checksOf.ts";
import { type DevCheckFiles, devCheckNamesIn } from "#src/daily/devCheckFiles.ts";
import type { DevCheckProblem, scriptTextSchema } from "#src/daily/devCheck.contract.ts";
import { devCheckProblems } from "#tests/helpers/devCheckProblems.ts";

/**
 * This repo's own scripts, moon files and `dev-checks.json`, as text by path, and its list of checks, for a case to change one
 * of them (slice-038a, slice-047a). What reads them and what judges them are asked together, since a rename is seen only by both.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
/** A file's path or a piece of its text, as a case writes it. */
export type Written = z.input<typeof scriptTextSchema>;

export const OURS: DevCheckFiles = Object.fromEntries(
  globSync(
    [
      "package.json",
      "dev-checks.json",
      "moon.yml",
      ".moon/workspace.yml",
      ".moon/tasks/*.yml",
      "packages/*/moon.yml",
    ],
    { cwd: ROOT },
  ).map((file) => [file, readFileSync(join(ROOT, file), "utf8")]),
);

/** The text of one of our files, nothing where it isn't there. */
export const ourText = (file: Written): Written => OURS[file] ?? "";

/** `files` with every `from` in one of them made `to`; a change that changes nothing is a fault of the case. */
export const changedIn = (
  files: DevCheckFiles,
  file: Written,
  from: Written,
  to: Written,
): DevCheckFiles => {
  const text = files[file];
  if (text?.includes(from) !== true) throw new Error(`${file} hasn't "${from}"`);
  return { ...files, [file]: text.replaceAll(from, to) };
};

/** The same of our own files. */
export const changed = (file: Written, from: Written, to: Written): DevCheckFiles =>
  changedIn(OURS, file, from, to);

const packageSchema = z.object({
  scripts: z.record(freeText("a script's name, as a case writes it"), freeText("what it runs")),
});
type Scripts = Readonly<z.input<typeof packageSchema>["scripts"]>;

/** One of the root's scripts written anew. */
export const scripted = (name: Written, text: (was: Written) => Written): DevCheckFiles => {
  const { scripts }: { readonly scripts: Scripts } = packageSchema.parse(
    JSON.parse(ourText("package.json")),
  );
  const written = { scripts: { ...scripts, [name]: text(scripts[name] ?? "") } };
  return { ...OURS, "package.json": JSON.stringify(written) };
};

type Name = (typeof CHECK_LIST)[number]["name"];
/** The list with one row's `runs` as given, or its name. */
export const rowsWith = (name: Name, change: Partial<Pick<CheckRow, "name" | "runs">>): CheckRows =>
  checkRowsSchema.parse(CHECK_LIST.map((row) => (row.name === name ? { ...row, ...change } : row)));

const problemsIn = (files: DevCheckFiles, rows: CheckRows): readonly DevCheckProblem[] =>
  devCheckProblems({ ...devCheckNamesIn(files), rows });

/** Each problem in a line, in order of its words, so a case says all there are and nothing of their order. */
const linesOf = (problems: readonly DevCheckProblem[]): readonly Written[] =>
  problems.map(({ is, ...rest }) => [is, ...Object.values(rest).map(String)].join(" ")).toSorted();

/** What's said of these files, held to our list; and of our own, held to these rows. */
export const saidOf = (files: DevCheckFiles): readonly Written[] =>
  linesOf(problemsIn(files, CHECK_ROWS));
export const saidByRows = (rows: CheckRows): readonly Written[] => linesOf(problemsIn(OURS, rows));
