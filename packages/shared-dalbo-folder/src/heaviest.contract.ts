import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  machineSettingsSchema,
  poolWorkspaceSchema,
  type workersSchema,
} from "./machine.contract.ts";
import type {
  RecordChanges,
  SharedDalboFolder,
  SharedFolderNeeds,
  WorkerLimits,
  WorkersFor,
} from "./sharedDalboFolder.contract.ts";
import { SHARED_TABLES, type Suite, suiteSchema } from "./sharedRecord.contract.ts";

/**
 * slice-031h1: the heaviest suites leave some workers free. By cl-albo1, 2026-12-26, the sixth version, on slice-031h2's record. In
 * `packages/shared-dalbo-folder/src/`: what's here is added to that slice's two contracts, and nothing of theirs is changed but
 * `WorkersFor`'s rule, which from here is the one that never changes.
 */

type Workers = Inferred<typeof workersSchema>;
const keptSchema = counted("workers kept free", z.number().int().nonnegative());
const secondsSchema = counted("seconds of tests, summed", z.number().int().positive());

/**
 * What each is with no setting. **They're in every dalbo's own code, so they never change,** as `CORES_PERCENT_UNSET` doesn't: a long
 * suite waits for 4, so under that what's kept free would start nobody.
 */
export const KEPT_FROM_HEAVIEST_UNSET = 4;
export const HEAVIEST_FROM_SECONDS_UNSET = 200;
/** The heaviest have this many between them at the least, or the whole limit where it's less, or on a small computer none would start. */
export const HEAVIEST_AT_LEAST = 4;
/** The kinds of test that are among the heaviest whatever their usual time, known or not. */
export const HEAVIEST_ALWAYS = ["stress"];

/** The computer's, both: whoever decides has to know which of everyone's suites are the heaviest, those of other projects too. */
export const machineHeaviestSchema = machineSettingsSchema.shape.pool.extend({
  keptFromHeaviest: keptSchema.optional(),
  heaviestFromSeconds: secondsSchema.optional(),
});
export type MachineHeaviest = Inferred<typeof machineHeaviestSchema>;

/** The most the heaviest have between them: the limit less what's kept. Of 13 it's 9, of 8 it's 4, of 6 it's 4, and of 2 it's 2. */
export type HeaviestHold = (limit: Workers, kept: Inferred<typeof keptSchema>) => Workers;
/** One whose usual time isn't known isn't, but for `HEAVIEST_ALWAYS`; nor is one a person has open. */
export type IsHeaviest = (
  suite: Pick<Suite, "tests" | "usualSeconds" | "watching">,
  from: Inferred<typeof secondsSchema>,
) => boolean;

/** What this slice takes the record to: a table more, `usual_times`. */
export const RECORD_FORMAT_WITH_USUAL_TIMES = 2;
/** A row each workspace, package and kind of test, those three its key: what its files' tests took, added up, in its last whole run that passed. */
export const usualTimeSchema = z.strictObject({
  workspace: poolWorkspaceSchema,
  package: suiteSchema.shape.package,
  tests: suiteSchema.shape.tests,
  seconds: suiteSchema.shape.usualSeconds.unwrap(),
  at: suiteSchema.shape.askedAt,
});
export type UsualTime = Inferred<typeof usualTimeSchema>;
/** What a usual time is kept by. */
export type WhichSuite = Pick<UsualTime, "workspace" | "package" | "tests">;
/** Every table there is from here. */
export const TABLES_WITH_USUAL_TIMES = { ...SHARED_TABLES, usual_times: usualTimeSchema };

/** Written in one change as the rest are: the row of its three keys, put in or written over. */
export interface RecordChangesWithUsualTimes extends RecordChanges {
  readonly usualTime?: UsualTime;
}
/** And read as `running` is: it waits for nobody. */
export interface UsualTimesNeeded {
  readonly usualTime: (of: WhichSuite) => UsualTime | null;
  readonly atOnce: <Answer>(
    work: (now: Parameters<Parameters<SharedFolderNeeds["record"]["atOnce"]>[0]>[0]) => {
      readonly changes: RecordChangesWithUsualTimes;
      readonly answer: Answer;
    },
  ) => { readonly is: "done"; readonly answer: Answer } | { readonly is: "busy" };
}

/** The interface, with two more. */
export interface SharedDalboFolderWithUsualTimes extends SharedDalboFolder {
  /** Null where no worktree of this computer has kept one: such a suite counts as long. */
  readonly usualSeconds: (of: WhichSuite) => UsualTime["seconds"] | null;
  /**
   * Said by this process's suite as it ends, where all its files ran and all passed; never by one that ran a part. **Where the record is
   * busy it's dropped,** never waited for and never thrown: a time lost costs one slow run, and the suite has passed.
   */
  readonly wholeRunTook: (seconds: UsualTime["seconds"]) => void;
}

/**
 * What's really kept free: the limit less `HeaviestHold`, and never the setting. Of 13 it's 4; of 6 it's 2, the setting being 4; of 4 or
 * fewer, or with the setting at 0, it's none.
 */
export type ReallyKept = (limit: Workers, hold: Workers) => Inferred<typeof keptSchema>;
/** What a least is cut to. */
export interface LeastFrom {
  readonly room: Workers;
  readonly kept: ReturnType<ReallyKept>;
  readonly leftOpen: Inferred<typeof keptSchema>;
}
/**
 * The least a suite starts on. **While it's patient, its most,** as slice-031h2 has it, cut to its room alone. After, its own least, and
 * for one that nobody typed and that isn't one of the heaviest, no more than what's really kept less the runs left open, and one at the
 * least: scenarios on 9 and one run open leave 3, and a middling suite starts on those. **Where nothing is kept, nothing is cut,** or a
 * long suite would start on one worker and keep it. One in the queue is counted by its least as if its patience were over.
 */
export type LeastNow = (
  suite: Pick<Suite, "most" | "least" | "typed" | "watching" | "tests" | "usualSeconds">,
  patient: boolean,
  now: LeastFrom,
) => Workers;

/** `least` is the suite's own, always; `patient`, whether its patience isn't over, is said beside it, and `LeastNow` does the rest (cl-rp1/618#1). */
export type AskingWithHeaviest = Parameters<WorkersFor>[0] &
  Pick<Suite, "tests" | "usualSeconds"> & { readonly patient: boolean };
export interface LimitsWithHeaviest extends WorkerLimits {
  readonly keptFromHeaviest: Inferred<typeof keptSchema>;
  readonly heaviestFromSeconds: Inferred<typeof secondsSchema>;
}
/**
 * The decision, with this added to slice-031h2's rule, its `least` being `LeastNow`'s:
 *
 * - **The heaviest, summed, never have more than `HeaviestHold`,** whoever's they are; and one's room is never more than that. So a number
 *   typed over it is refused, saying what's kept and by which setting.
 * - **One ahead is counted only against workers it could be given:** the heaviest that wait count, all together, for no more than the
 *   heaviest may still take. So one that waits for another to end doesn't hold a short one back from what's kept free. That's none, and
 *   never less, where they have more than their share already, as beside a worktree without this rule.
 */
export type WorkersForWithHeaviest = (
  suite: AskingWithHeaviest,
  running: Parameters<WorkersFor>[1],
  queue: Parameters<WorkersFor>[2],
  limits: LimitsWithHeaviest,
) => ReturnType<WorkersFor>;
