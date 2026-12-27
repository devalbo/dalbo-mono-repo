import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FolderPath, RepoPath } from "dalbo-limits";
import { z } from "zod";
import type { LintOutput } from "#src/codeSmells/counts.ts";
import { BFG_PLUGINS } from "#src/lintCounts/bfgBase.ts";
import {
  filesReadSchema,
  findsOf,
  type LintFind,
  rulesRunSchema,
} from "#src/lintCounts/lintCounts.ts";
import type { LintBucketed } from "./bucket.contract.ts";
import { type RuleOptions, withLetBy } from "./bucketed.ts";

/**
 * oxlint once more for each rule with finds for later, with what lets those by (slice-023k): what it finds even so is held.
 *
 * Each has a run of its own, over the files it was found in and no other. So the config needs no patterns of files, which oxlint reads from where a config is,
 * and this one is in a folder of its own.
 */

export const lintConfigSchema = defaultBranded("LintConfigMade", z.string()).schema();
/** oxlint's report on `files` at a root, by the config given, which is in no file there. */
export type LintBy = (
  root: FolderPath,
  config: Inferred<typeof lintConfigSchema>,
  files: readonly RepoPath[],
) => LintOutput;

interface Asked {
  readonly bucketed: LintBucketed;
  /** The rule's own, as the first run had them. */
  readonly options: RuleOptions;
  readonly files: readonly RepoPath[];
}

const configFor = ({ bucketed: { rule, letBy }, options }: Asked) =>
  lintConfigSchema.parse(
    JSON.stringify({
      plugins: BFG_PLUGINS,
      categories: { correctness: "off" },
      rules: { [rule]: ["warn", ...withLetBy(options, letBy)] },
    }),
  );

/** One that reads a file fewer, or doesn't have the rule on, would have all it missed counted for later: so it throws. */
export const foundEvenSo = (
  lintBy: LintBy,
  root: FolderPath,
  asked: Asked,
): readonly LintFind[] => {
  const { files } = asked;
  return files.length === 0
    ? []
    : findsOf(lintBy(root, configFor(asked), files), {
        rules: rulesRunSchema.parse(1),
        files: filesReadSchema.parse(files.length),
      });
};
