import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { DevCheckType } from "./checkList.contract.ts";
import type { underReviewSchema } from "./checkWords.contract.ts";

/**
 * slice-047b: `pnpm check` and `pnpm check:all` run in two stages. By cl-albo1, 2026-12-26. In
 * `packages/vitest-preset/src/daily/`, beside slice-047a's list, which it adds no field to.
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
      readonly tasks: readonly [CheckTask, ...CheckTask[]];
      /** `stopped` where it was told to stop at the first: what else would have failed isn't known, and that's said. */
      readonly theRest: "ran" | "stopped";
    }
  | { readonly is: "failed-unread" }
  | { readonly is: "not-run"; readonly since: CheckStage };

/** Which checks each stage has, for a command: the list's, in its order. Every one of the command's is in one. */
export type StagesOf = (
  command: "check" | "check:all",
) => Readonly<Record<CheckStage, readonly DevCheckType[]>>;

/** The last lines, one a stage, after all moon has said. */
export type StagesSaid = (
  command: "check" | "check:all",
  ended: Readonly<Record<CheckStage, StageEnd>>,
) => readonly ShownWords[];
