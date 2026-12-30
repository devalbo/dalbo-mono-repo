import { shownWords } from "dalbo-brands";
import { type LintOutput, type RuleFound, ruleFound } from "#src/reading/ruleOutput.ts";
import type { RepoPath } from "#src/report.ts";
import { type GitUse, gitUseSchema } from "./startsGit.contract.ts";

/** What the lint found by the rule in startsGitPlugin.ts, or why it can't be believed (slice-066, Design 8). */

export const gitUsesIn = (printed: LintOutput, held: readonly RepoPath[]): RuleFound<GitUse> =>
  ruleFound(printed, held, {
    checker: shownWords("starts-git"),
    rule: shownWords("versions(starts-git)"),
    beside: [],
    readAs: (at, said) => {
      const { data } = gitUseSchema.safeParse({ ...at, is: said });
      return data === undefined ? null : [data];
    },
  });
