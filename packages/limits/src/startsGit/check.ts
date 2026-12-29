import { countsOf, type ShownWords, shownWords } from "dalbo-brands";
import type { FiledRow } from "#src/reading/filedList.ts";
import { failing, passing, type RepoPath, repoPathSchema } from "#src/report.ts";
import { type GitUse, PUTS_TOGETHER, type StartsGitReport } from "./startsGit.contract.ts";

/**
 * starts-git's judging (slice-066, Design 8): only git's own package starts git, or knows it by name. A file listed has the many its row says,
 * each step down kept.
 */

export const LIST_FILE = repoPathSchema.parse("starts-git.approved.json");

const ASK = "ask what's committed through `dalbo-version-control`";
/** What each was, and what to do in its place. */
const SAID: Readonly<Record<GitUse["is"], ShownWords>> = {
  name: shownWords(`git by its name: ${ASK}`),
  key: shownWords(
    "`git` as a key, so a lookup could decide by which system it is: ask the system a question in its place",
  ),
  files: shownWords(`one of git's own files: ${ASK}`),
  "any-program": shownWords(
    "a shell, or what could be one, whose line can start anything: start the program itself",
  ),
  package: shownWords(`git's own package: ${ASK}, and take git where the two are put together`),
  "given-on": shownWords(
    "git's own package given on, so whoever takes it from here would go unseen: give what the interface has",
  ),
};

const placeOf = ({ line, column }: GitUse) => `${String(line)}:${String(column)}`;
const lineOf = (use: GitUse) => `✗ ${use.file}:${placeOf(use)}: ${SAID[use.is]}`;

/** A listed file, held to its row: which of them is new can't be known, so each place is said. */
const againstRow = (
  { file, most }: FiledRow,
  found: readonly GitUse[],
  isThere: boolean,
): readonly ReturnType<typeof lineOf>[] => {
  const many = String(found.length);
  if (found.length === most) return [];
  if (found.length === 0)
    return [`✗ ${file}: ${isThere ? "none now" : "not there now"}: remove its row of ${LIST_FILE}`];
  return found.length > most
    ? [
        `✗ ${file}: ${many}, past the ${String(most)} ${LIST_FILE} has: they're at ${found.map((one) => placeOf(one)).join(", ")}`,
        ...found.map((one) => lineOf(one)),
      ]
    : [`✗ ${file}: ${many}, below the ${String(most)} ${LIST_FILE} has: lower its row to ${many}`];
};

/** A file that puts the two together may take git's package, and nothing else of these. */
const isLetBy = ({ file, is }: GitUse): boolean => is === "package" && PUTS_TOGETHER.includes(file);

/** Each file that may take it and doesn't: one that's moved would leave its name let by. */
const notTogether = (uses: readonly GitUse[]): readonly RepoPath[] =>
  PUTS_TOGETHER.filter((file) => !uses.some((use) => use.file === file && isLetBy(use)));

export const startsGitReport: StartsGitReport = (uses, held, list) => {
  const found = uses.filter((use) => !isLetBy(use));
  const byFile = Map.groupBy(found, ({ file }) => file);
  const listed = new Set(list.map(({ file }) => file));
  const lines = [
    ...found.filter(({ file }) => !listed.has(file)).map((use) => lineOf(use)),
    ...list.flatMap((row) => againstRow(row, byFile.get(row.file) ?? [], held.includes(row.file))),
    ...notTogether(uses).map(
      (file) => `✗ ${file}: doesn't take git's package now: take it out of PUTS_TOGETHER`,
    ),
  ].map((line) => shownWords(line));
  const counts = countsOf(
    found.map(({ file, is }) => ({ of: is, in: file })),
    true,
  );
  const files = `${String(held.length)} files`;
  return lines.length === 0
    ? passing(
        shownWords(
          `starts-git ✓: ${files}, and none leads to git but the ${String(list.length)} listed, ${String(found.length)} in all`,
        ),
        counts,
      )
    : failing(
        [...lines, shownWords(`starts-git ✗: ${String(lines.length)} refused, of ${files}`)],
        counts,
      );
};
