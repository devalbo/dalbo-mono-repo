import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type PackageChange,
  packageChangeSchema,
  type FileText,
  type PackageName,
  packageNameSchema,
  secondsSchema,
  taskSchema,
} from "./quick.contract.ts";

/** The quick runs of a worktree, a line each in `.check/numbers/quick-runs.jsonl`, and what they say of the next (slice-031g). */

export const contractSumSchema = defaultBranded("ContractSum", z.string().min(1)).schema();
export type Sums = Readonly<Record<PackageName, Inferred<typeof contractSumSchema>>>;

export const quickRunKeptSchema = z.strictObject({
  at: z.iso.datetime(),
  packages: z.array(packageNameSchema),
  /** Whether nothing failed: only then do its contracts count as tested. */
  right: z.boolean(),
  took: secondsSchema,
  load: counted("the computer's load as the run ended", z.number().nonnegative()),
  cached: z.array(taskSchema),
  /** Each package's `contract.sum`, by its name. */
  sums: z.record(packageNameSchema, contractSumSchema),
});
export type QuickRunKept = Inferred<typeof quickRunKeptSchema>;

/** The runs in the file's text. A line cut off by a stop, or of an older form, is passed over: they're for an estimate. */
export const runsIn = (text: FileText): readonly QuickRunKept[] =>
  text.split("\n").flatMap((line) => {
    try {
      return [quickRunKeptSchema.parse(JSON.parse(line))];
    } catch {
      return [];
    }
  });

/** How many of the last runs an estimate is from: enough to show the spread, few enough to be of this machine now. */
const LAST = 12;
/** How long the last runs of the very same packages took. */
export const tookBefore = (
  runs: readonly QuickRunKept[],
  packages: readonly PackageName[],
): readonly QuickRunKept["took"][] => {
  const same = packages.toSorted().join(" ");
  return runs
    .filter((run) => run.right && run.packages.toSorted().join(" ") === same)
    .slice(-LAST)
    .map(({ took }) => took);
};

interface ContractsKnown {
  readonly usedBy: (name: PackageName) => readonly PackageName[];
  readonly now: Sums;
  readonly runs: readonly QuickRunKept[];
}
/**
 * What each changed package's change is to those that use it: by its contract now, and at the last run that went right. One
 * with no contract, or none before, counts as changed.
 */
export const packageChanges = (
  changed: readonly PackageName[],
  { usedBy, now, runs }: ContractsKnown,
): readonly PackageChange[] => {
  const last = runs.findLast(({ right }) => right)?.sums ?? {};
  return changed.map((name) => {
    const same = now[name] !== undefined && now[name] === last[name];
    return packageChangeSchema.parse({
      package: name,
      what: same ? "internals-only" : "contract",
      usedBy: usedBy(name),
    });
  });
};
