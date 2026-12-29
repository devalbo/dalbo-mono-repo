import { shownWords } from "dalbo-brands";
import {
  type CheckReport,
  failing,
  type FileText,
  fileTextSchema,
  passing,
  type Ports,
  type RepoPath,
  unable,
} from "dalbo-limits";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import type { PackageKnown } from "#src/counts/approvedLists.ts";
import type { ListFile } from "#src/counts/held/listsHeld.contract.ts";
import { HELD, type HeldList, pathOf } from "#src/counts/held/reading.ts";
import type { Ran } from "#src/counts/keepCommand.ts";
import { resultIn } from "#src/counts/kept.ts";
import { type Bring, notBrought } from "./brought.ts";
import { countedToday } from "./counted.ts";

/** Each list `lists:today` brings down, with the check that counts for it (slice-047d, Design 7). */

export interface TodayPorts {
  readonly readText: Ports["readText"];
  readonly write: (file: RepoPath, text: FileText) => void;
  readonly isHere: (checker: Checker) => boolean;
  readonly run: (checker: Checker) => Promise<Ran>;
  readonly packages: () => readonly PackageKnown[];
  /** Those whose own code brings them, since a count alone doesn't say all of a row, or of what's beside the rows. */
  readonly own: ReadonlyMap<ListFile, (bring: Bring) => CheckReport>;
}

/** A list, and the check that counts for it. */
export interface Listed {
  readonly one: HeldList;
  readonly checker: Checker;
}
/** The secrets scan's rows are by a match's hash, which no count says, and its form is other repos' too: a row there is taken out by hand. */
export const LISTED: readonly Listed[] = HELD.filter(
  ({ checker }) => checker !== "secrets-scan",
).flatMap((one) =>
  CHECKERS.filter(({ checker }) => checker === one.checker).map((checker) => ({ one, checker })),
);

const NO_ROWS = fileTextSchema.parse('{ "approvedBy": [], "rows": [] }');

/** Why a check has nothing to bring its list down by: it said it couldn't look, or it broke. */
const couldntLook = ({ one, checker }: Listed, { stderr }: Ran): CheckReport =>
  unable([
    shownWords(`✗ ${checker.checker} couldn't look, so ${one.list} is as it was`),
    ...stderr
      .split("\n")
      .filter((line) => line !== "")
      .map((line) => shownWords(`  ${line}`)),
  ]);

/** A list that isn't there. One a repo may be without allows nothing: its check says what needs a row. */
const noList = ({ mayBeGone, list }: HeldList): CheckReport =>
  mayBeGone === true
    ? passing(shownWords(`${list} isn't there`), [])
    : failing([notBrought(pathOf(list), false)], []);

/** A list brought by what its check counts, as its own program says it. */
export const byItsCounts = async (
  listed: Listed,
  bring: Bring,
  { readText, run, packages }: TodayPorts,
): Promise<CheckReport> => {
  const { one, checker } = listed;
  const text = readText(pathOf(one.list)) ?? (bring.approval === null ? null : NO_ROWS);
  if (text === null) return noList(one);
  const ran = await run(checker);
  // Anything but its two verdicts.
  if (ran.exit !== 0 && ran.exit !== 1) return couldntLook(listed, ran);
  const read = resultIn(ran.stdout, shownWords(`what ${checker.checker} printed`));
  if (read.is === "wrong") return unable([shownWords(`✗ ${read.why}`)]);
  return countedToday({ list: one, text, counts: read.result.counts, packages: packages() }, bring);
};
