import {
  type CheckExit,
  type CheckResult,
  countedCommitSchema,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import type { FilePath, FileText } from "dalbo-facts";
import type { Checker } from "#src/checkers/checkers.ts";
import { disagreements, type PackageKnown } from "#src/counts/approved.ts";
import { type ResultRead, resultIn, resultText } from "#src/counts/kept.ts";
import type { Answer } from "#src/counts/trendCommand.ts";

/** `pnpm counts:keep <folder>`: every checker's result at this commit, each kept as `<folder>/<commit>/<checker>.json` (slice-023h). */

export const KEEP_USAGE = shownWords("usage: pnpm counts:keep <folder>");

/** What a checker's program ended with; no exit of a checker's, where it broke. */
export interface Ran {
  readonly exit: CheckExit | null;
  readonly stdout: FileText;
  readonly stderr: FileText;
}
export interface KeepPorts {
  /** The commit checked out, or null where git can't say. */
  readonly head: () => ShownWords | null;
  /** Whether the checker's program is in this repo. */
  readonly isHere: (checker: Checker) => ReturnType<typeof Boolean>;
  readonly run: (checker: Checker) => Promise<Ran>;
  /** What's kept already of the checker at the commit. */
  readonly kept: (commit: CheckResult["commit"], checker: Checker["checker"]) => FileText | null;
  readonly keep: (result: CheckResult, text: ShownWords) => void;
  readonly readText: (file: FilePath) => FileText | null;
  readonly packages: () => readonly PackageKnown[];
}

/** One checker's end: kept, or why it isn't. */
interface Kept {
  readonly line: ShownWords;
  readonly more: readonly ShownWords[];
  readonly exit: Answer["exit"];
  readonly result: CheckResult | null;
}
/** Why it isn't kept, and what's wrong, a line each. */
const notKept = (why: ShownWords, more: Kept["more"] = []): Kept => ({
  line: shownWords(`not kept: ${why}`),
  more,
  exit: 1,
  result: null,
});

const fileOf = (commit: CheckResult["commit"], checker: Checker["checker"]) =>
  shownWords(`${commit}/${checker}.json`);

/** Whether a result is this checker's, of this commit alone, and as its list says. */
const judged = (
  read: ResultRead,
  { checker }: Checker,
  commit: CheckResult["commit"],
  { readText, packages }: KeepPorts,
): Kept => {
  if (read.is === "wrong") return notKept(read.why);
  const { result } = read;
  if (result.checker !== checker)
    return notKept(shownWords(`${checker} says it's ${result.checker}`));
  if (result.readFrom.kind !== "commit")
    return notKept(shownWords(`${checker} read files that aren't committed`));
  if (result.commit !== commit)
    return notKept(shownWords(`${checker} read ${result.commit}, not ${commit}`));
  const wrong = result.passed ? disagreements(result, readText, packages()) : [];
  return wrong.length === 0
    ? { line: shownWords(`kept: ${checker} at ${commit}`), more: [], exit: 0, result }
    : notKept(
        shownWords(`${checker} and its approved list disagree`),
        wrong.map((line) => shownWords(`  ${line}`)),
      );
};

const countedBy = async (
  one: Checker,
  commit: CheckResult["commit"],
  ports: KeepPorts,
): Promise<Kept> => {
  const { checker } = one;
  const before = ports.kept(commit, checker);
  if (before !== null) {
    const read = resultIn(before, fileOf(commit, checker));
    return read.is === "read"
      ? {
          line: shownWords(`already kept: ${checker} at ${commit}`),
          more: [],
          exit: 0,
          result: null,
        }
      : { line: read.why, more: [], exit: 2, result: null };
  }
  const { exit, stdout, stderr } = await ports.run(one);
  // Anything but its two verdicts: it said it couldn't look, or it broke.
  if (exit === null || exit === 2 || stdout === "") {
    const said = stderr.trimEnd().split("\n");
    return notKept(
      shownWords(`${checker} couldn't look, which isn't the same as finding 0`),
      said.filter((line) => line !== "").map((line) => shownWords(`  ${line}`)),
    );
  }
  return judged(resultIn(stdout, shownWords(`what ${checker} printed`)), one, commit, ports);
};

/**
 * Every checker of the list run, the lot at once, and written only when the last has ended: one written sooner would be a file that isn't
 * committed to those still running, where the folder is in the repo.
 */
export const keepRun = async (
  argv: Readonly<typeof process.argv>,
  checkers: readonly Checker[],
  ports: KeepPorts,
): Promise<Answer> => {
  if (argv.length !== 1 || argv[0]?.startsWith("-") === true)
    return { exit: 2, lines: [KEEP_USAGE] };
  const head = countedCommitSchema.safeParse(ports.head()?.trim()).data;
  if (head === undefined)
    return { exit: 2, lines: [shownWords("git couldn't say which commit this is")] };
  const here = checkers.filter((one) => ports.isHere(one));
  if (here.length === 0)
    return { exit: 2, lines: [shownWords("no checker of the list is in this repo")] };
  const each = await Promise.all(here.map((one) => countedBy(one, head, ports)));
  for (const { result } of each) if (result !== null) ports.keep(result, resultText(result));
  const away = checkers.filter((one) => !here.includes(one)).map(({ checker }) => checker);
  const lines = [
    ...each.flatMap(({ line, more }) => [line, ...more]),
    ...(away.length === 0 ? [] : [shownWords(`not in this repo, so not run: ${away.join(", ")}`)]),
  ];
  const ends = each.map(({ exit }) => exit);
  const exit = ends.find((one) => one === 2) ?? ends.find((one) => one === 1) ?? 0;
  return { exit, lines };
};
