import { type FolderPath, packagesIn, type RepoPath, repoPathSchema } from "dalbo-limits";
import type { LintBucketed, PlacedSite } from "#src/codeSmells/bucket/bucket.contract.ts";
import { lintParted } from "#src/codeSmells/bucket/parted.ts";
import { foundEvenSo, type LintBy } from "#src/codeSmells/bucket/secondRun.ts";
import { HELD, type LintOutput, packageOf } from "#src/codeSmells/counts.ts";
import { partOf } from "#src/codeSmells/rules/smells.ts";
import { findsIn, type LintFind } from "#src/lintCounts/lintCounts.ts";
import { type LintNow, type LintSite, lintSiteSchema } from "./lintRatchet.contract.ts";
import { type ConfigPrinted, errorsIn, measuredIn, optionsIn } from "./measured.ts";

/** What the design rules find at a root, held apart from what's for later (slices 023b1 and 023k). */

/** How oxlint is asked: each of these runs it. */
export interface LookPorts {
  /** What oxlint prints of `files` at a root, by the dailies' config there. */
  readonly lintAt: (root: FolderPath, files: readonly RepoPath[]) => LintOutput;
  readonly lintBy: LintBy;
  /** One of the root's configs, as oxlint reads it. */
  readonly configAt: (
    root: FolderPath,
    config: "oxlint.config.ts" | "oxlint.dailies.config.ts",
  ) => ConfigPrinted;
}

/** Everything found, what's held apart from what's for later, and what it was found by. */
export interface Looked {
  readonly sites: readonly LintSite[];
  readonly later: readonly LintSite[];
  readonly now: LintNow;
}

const placedIn =
  (packages: readonly RepoPath[]) =>
  ({ rule, file, line, at }: LintFind): PlacedSite => ({
    at,
    site: lintSiteSchema.parse({
      rule,
      package: packageOf(file, packages),
      part: partOf(file),
      file,
      line,
    }),
  });

const filesOf = (finds: readonly LintFind[], { rule }: LintBucketed) =>
  [...new Set(finds.filter((find) => find.rule === rule).map(({ file }) => file))].map((file) =>
    repoPathSchema.parse(file),
  );

/** Each file is named, so no `.eslintignore` or the like takes a folder out unseen: given a folder, oxlint reads those too. */
export const looked = (
  { lintAt, lintBy, configAt }: LookPorts,
  root: FolderPath,
  paths: readonly RepoPath[],
): Looked => {
  const files = paths.filter((path) => path.startsWith("packages/") && HELD.test(path));
  const daily = configAt(root, "oxlint.dailies.config.ts");
  const measured = measuredIn(daily);
  const plain = findsIn(lintAt(root, files)).filter(({ mark }) => mark === "design");
  const evenSo = measured.bucketed.flatMap((bucketed) =>
    foundEvenSo(lintBy, root, {
      bucketed,
      options: optionsIn(daily, bucketed.rule),
      files: filesOf(plain, bucketed),
    }),
  );
  const placed = placedIn(packagesIn(paths));
  const { held, later } = lintParted(
    plain.map((find) => placed(find)),
    evenSo.map((find) => placed(find)),
    measured.bucketed,
  );
  const errors = errorsIn(configAt(root, "oxlint.config.ts"), daily);
  return { sites: held, later, now: { measured, errors } };
};
