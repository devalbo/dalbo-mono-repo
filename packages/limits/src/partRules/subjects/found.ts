import { shownWords } from "dalbo-brands";
import { writtenIn } from "#src/partRules/found.ts";
import {
  type FoundAt,
  type LintOutput,
  type RuleFound,
  ruleFound,
} from "#src/reading/ruleOutput.ts";
import type { Argv, RepoPath } from "#src/report.ts";
import { type OwnNames, reachedBy } from "./reached.ts";
import type { UsedAcross } from "./subjects.contract.ts";

/** Every import in dalbo's source of another file of it, by the lint's rule that finds them for part-rules (slice-049c, Design 4). */

/** One import, and what of: `isPassedOn` where whoever imports this file has it too. */
export interface Import extends Pick<UsedAcross, "file" | "line" | "uses"> {
  readonly isPassedOn: boolean;
}

/** What one thing the rule said comes to; null for what it wouldn't have said, or a name of dalbo's own that isn't one. */
const importsBy = (
  { file, line }: FoundAt,
  said: Argv[number],
  names: OwnNames,
): readonly Import[] | null => {
  if (said === "worked-out") return [];
  const written = writtenIn(said);
  if (written === null || line === undefined) return null;
  if (written.is === "named") return [];
  const reached = reachedBy(file, written.text, names);
  if (reached.is === "no-such-name") return null;
  return reached.is === "elsewhere"
    ? []
    : [{ file, line, uses: reached.path, isPassedOn: written.is === "passed-on" }];
};

/** Every import, or why the lint can't be believed. An import by a name that's worked out isn't one that can be told: part-rules refuses it. */
export const importsIn = (
  printed: LintOutput,
  held: readonly RepoPath[],
  names: OwnNames,
): RuleFound<Import> =>
  ruleFound(printed, held, {
    checker: shownWords("subject-uses"),
    rule: shownWords("parts(what-it-uses)"),
    beside: [shownWords("parts(store-named)")],
    readAs: (at, said) => importsBy(at, said, names),
  });
