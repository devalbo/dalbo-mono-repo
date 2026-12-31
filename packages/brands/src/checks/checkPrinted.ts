import type { z } from "zod";
import type { CheckExit } from "./checkExit.ts";
import {
  type CheckCount,
  type CheckResult,
  checkResultSchema,
  countedCommitSchema,
} from "./checkResult.contract.ts";
import { type ShownWords, shownWords } from "#src/declaredLeaves.ts";

/** What a checker's program prints, in words or, with `--json`, as one `CheckResult` (slice-023h): worked out here, and written by its `bin/`. */

/** What a checker's judge found. */
export interface JudgedReport {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
  readonly counts: readonly CheckCount[];
}

type ResultAsWritten = Readonly<z.input<typeof checkResultSchema>>;
/** What the files were read at: the commit, and whether any file there isn't as committed. */
export interface ReadAt {
  readonly commit: ResultAsWritten["commit"];
  readonly isChanged: boolean;
}
/** Asked of version control by the checker's own package, which can lean on it as this one can't (slice-066a). It's asked only for a result, and gives its words where that can't be told (slice-057o). */
export type SaysReadAt = () => Promise<
  | { readonly is: "answered"; readonly answer: ReadAt }
  | { readonly is: "failed"; readonly said: ShownWords }
>;

/** What a result says beside what was found. */
export interface ResultFrom extends Readonly<Pick<ResultAsWritten, "checker" | "countedAt">> {
  readonly measuredBy: readonly ResultAsWritten["measuredBy"][number][];
  readonly readAt: SaysReadAt;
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

const resultOf = (
  report: JudgedReport,
  from: ResultFrom,
  { commit, isChanged }: ReadAt,
): CheckResult =>
  checkResultSchema.parse({
    format: 1,
    checker: from.checker,
    countedAt: from.countedAt,
    commit,
    readFrom: { kind: isChanged ? "uncommitted" : "commit" },
    measuredBy: from.measuredBy,
    passed: report.exit === 0,
    counts: report.counts,
  });

type Told =
  | { readonly is: "told"; readonly at: ReadAt }
  | { readonly is: "cant-say"; readonly why: ShownWords };
/** What was read, a whole commit; or why that can't be said. A result that's wrong in another way isn't this one's to say. */
const toldAt = async ({ checker, readAt }: ResultFrom): Promise<Told> => {
  const cantSay = (why: ShownWords): Told => ({
    is: "cant-say",
    why: shownWords(
      `✗ it can't be told which commit ${checker} read, so there's no result: ${why}`,
    ),
  });
  const read = await readAt();
  if (read.is === "failed") return cantSay(read.said);
  const { commit, isChanged } = read.answer;
  try {
    return { is: "told", at: { commit: countedCommitSchema.parse(commit), isChanged } };
  } catch (error) {
    return cantSay(shownWords(String(error)));
  }
};

/** The object alone on stdout and the words on stderr; nothing on stdout where it couldn't look, or it can't be told at which commit. */
export const printedAsJson = async (report: JudgedReport, from: ResultFrom): Promise<Printed> => {
  const stderr = linesSaid(report.lines);
  if (report.exit === 2) return { exit: 2, stdout: NOTHING, stderr };
  const told = await toldAt(from);
  if (told.is === "cant-say") {
    return { exit: 2, stdout: NOTHING, stderr: linesSaid([...report.lines, told.why]) };
  }
  const result = resultOf(report, from, told.at);
  return { exit: report.exit, stdout: linesSaid([shownWords(JSON.stringify(result))]), stderr };
};
