import { shownWords } from "dalbo-brands";
import { type LintOutput, type RuleFound, ruleFound } from "#src/reading/ruleOutput.ts";
import type { RepoPath } from "#src/report.ts";
import { type StoreNaming, storeNamingSchema } from "#src/partRules/storeNamed.contract.ts";

/** Each place the lint found a store named, by the rule in rule.ts, or why it can't be believed (slice-062e, Design 6). */

const SAID = /^(?<is>[a-z-]+): (?<named>.+)$/su;

export const storesNamedIn = (
  printed: LintOutput,
  held: readonly RepoPath[],
): RuleFound<StoreNaming> =>
  ruleFound(printed, held, {
    checker: shownWords("store-named"),
    rule: shownWords("parts(store-named)"),
    beside: [shownWords("parts(what-it-uses)")],
    readAs: ({ file, line }, said) => {
      const { data } = storeNamingSchema.safeParse({ ...SAID.exec(said)?.groups, file, line });
      return data === undefined ? null : [data];
    },
  });
