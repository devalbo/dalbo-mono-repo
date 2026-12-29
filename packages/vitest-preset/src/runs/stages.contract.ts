import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { DevCheckType, moonWordSchema } from "#src/daily/checkList.contract.ts";
import type { underReviewSchema } from "#src/daily/checkWords.contract.ts";

/**
 * slice-047b: `pnpm check` and `pnpm check:all` run in two stages. By cl-albo1, 2026-12-26. In
 * `packages/vitest-preset/src/runs/`; slice-047a's list, in `src/daily/`, has no field added to it.
 */

/** In the order they run. */
export const checkStageSchema = defaultBranded(
  "DevCheckStage",
  z.enum(["static", "tests"]),
).schema();
export type CheckStage = z.input<typeof checkStageSchema>;

/** A check's stage, from what it has under review, so a check has no stage of its own to get wrong. */
export const STAGE_OF: Readonly<Record<z.input<typeof underReviewSchema>, CheckStage>> = {
  "source-code": "static",
  "package-and-folder-layout": "static",
  "test-suite": "static",
  "whole-repo": "static",
  "change-itself": "static",
  "running-program": "tests",
};

/**
 * Typed after `pnpm check` or `pnpm check:all`: moon stops at the first failure, in either stage (devalbo, 2026-12-26: "can we add a
 * parameter to stop running after 1st failure (it's ok to run all by default)"). Ours, as `--cached` is, and never passed on.
 */
export const STOP_AT_FIRST_FAILURE = "--stop-at-first-failure";

/** One check in one package, as moon names it: `dalbo:lint`. */
export const checkTaskSchema = defaultBranded(
  "DevCheckTask",
  z.string().regex(/^[a-z][a-z0-9-]*:[a-z]+(?:-[a-z]+)*$/u),
).schema();
type CheckTask = Inferred<typeof checkTaskSchema>;

/** How a stage ended. **One not run is never said to have passed,** and one whose moon said nothing of what failed says so. */
export type StageEnd =
  | { readonly is: "passed" }
  | {
      readonly is: "failed";
      readonly tasks: readonly [CheckTask, ...(readonly CheckTask[])];
      /** `stopped` where it was told to stop at the first: what else would have failed isn't known, and that's said. */
      readonly theRest: "ran" | "stopped";
    }
  | { readonly is: "failed-unread" }
  | { readonly is: "not-run"; readonly since: CheckStage }
  /** It has no check of what the run was narrowed to (slice-003a4). */
  | { readonly is: "not-asked" };

/** The commands that run in stages. */
export type StagedCommand = "check" | "check:all";

/** Which checks each stage has, for a command: the list's, in its order. Every one of the command's is in one, but those of nothing in `reviewing`, where that names anything (slice-003a4). */
export type StagesOf = (
  command: StagedCommand,
  reviewing: readonly Inferred<typeof underReviewSchema>[],
) => Readonly<Record<CheckStage, readonly DevCheckType[]>>;

/** The last lines, one a stage, after all moon has said. */
export type StagesSaid = (
  command: StagedCommand,
  ended: Readonly<Record<CheckStage, StageEnd>>,
) => readonly ShownWords[];

/**
 * How `pnpm check` or `pnpm check:all` starts moon, once a stage: slice-047a's, with a stage's words each in place of one line's. What was
 * typed goes to both, last, but for what's ours. `CACHED` typed after `check:all` leaves out `--force`; after `check`, which has no
 * `--force`, it's refused.
 */
export type MoonStartOf = (
  command: StagedCommand,
  typed: readonly Inferred<typeof moonWordSchema>[],
  reviewing: readonly Inferred<typeof underReviewSchema>[],
) =>
  | {
      readonly is: "start";
      /** Each stage's checks: one with none isn't started. */
      readonly runs: ReturnType<StagesOf>;
      readonly words: Readonly<Record<CheckStage, readonly Inferred<typeof moonWordSchema>[]>>;
      /** `STOP_AT_FIRST_FAILURE` was typed. */
      readonly stopsAtFirst: boolean;
      /** `whole` for `check:all`, cached or not; `check` leaves the environment as it was. */
      readonly testRun: "whole" | null;
    }
  | { readonly is: "refused"; readonly why: ShownWords };
