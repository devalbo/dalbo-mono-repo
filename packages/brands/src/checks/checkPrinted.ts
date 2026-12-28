import type { z } from "zod";
import type { CheckExit } from "./checkExit.ts";
import { type CheckCount, checkResultSchema, countedCommitSchema } from "./checkResult.contract.ts";
import { type ShownWords, shownWords } from "#src/declaredLeaves.ts";

/** What a checker's program prints, in words or, with `--json`, as one `CheckResult` (slice-023h): worked out here, and written by its `bin/`. */

/** What a checker's judge found. */
export interface JudgedReport {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
  readonly counts: readonly CheckCount[];
}

/** git asked in the folder that was checked: what it printed, or null where it couldn't. */
export type AsksGit = (question: "rev-parse HEAD" | "status --porcelain") => ShownWords | null;

type ResultAsWritten = Readonly<z.input<typeof checkResultSchema>>;
/** What a result says beside what was found. */
export interface ResultFrom extends Readonly<Pick<ResultAsWritten, "checker" | "countedAt">> {
  readonly measuredBy: readonly ResultAsWritten["measuredBy"][number][];
  readonly git: AsksGit;
}

export interface Printed {
  readonly exit: CheckExit;
  readonly stdout: ShownWords;
  readonly stderr: ShownWords;
}

const JSON_FLAG = "--json";
interface AskedFor<Word> {
  readonly json: boolean;
  readonly rest: readonly Word[];
}
/** Whether a result was asked for, and the words that are the checker's own. */
export const withoutJson = <Word>(argv: readonly Word[]): AskedFor<Word> => ({
  json: argv.some((word) => word === JSON_FLAG),
  rest: argv.filter((word) => word !== JSON_FLAG),
});

const NOTHING = shownWords("");
const linesSaid = (lines: readonly ShownWords[]) =>
  shownWords(lines.map((line) => `${line}\n`).join(""));

export const printedInWords = ({ exit, lines }: JudgedReport): Printed => ({
  exit,
  stdout: linesSaid(lines),
  stderr: NOTHING,
});

/** The object alone on stdout and the words on stderr; nothing on stdout where it couldn't look, or git can't say at which commit. */
export const printedAsJson = (report: JudgedReport, from: ResultFrom): Printed => {
  const stderr = linesSaid(report.lines);
  if (report.exit === 2) return { exit: 2, stdout: NOTHING, stderr };
  const commit = countedCommitSchema.safeParse(from.git("rev-parse HEAD")?.trim());
  const changed = from.git("status --porcelain");
  if (!commit.success || changed === null) {
    const why = `✗ git couldn't say which commit ${from.checker} read, so there's no result`;
    return { exit: 2, stdout: NOTHING, stderr: linesSaid([...report.lines, shownWords(why)]) };
  }
  const result = checkResultSchema.parse({
    format: 1,
    checker: from.checker,
    countedAt: from.countedAt,
    commit: commit.data,
    readFrom: { kind: changed.trim() === "" ? "commit" : "uncommitted" },
    measuredBy: from.measuredBy,
    passed: report.exit === 0,
    counts: report.counts,
  });
  return { exit: report.exit, stdout: linesSaid([shownWords(JSON.stringify(result))]), stderr };
};
