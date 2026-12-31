import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  CACHED,
  CHECK_LIST,
  type DevCheckType,
  devCheckTypeSchema,
} from "#src/daily/checkList.contract.ts";
import { checksOf } from "#src/daily/checksOf.ts";
import { checkCommandSchema, underReviewSchema } from "#src/daily/checkWords.contract.ts";
import { STOP_AT_FIRST_FAILURE } from "./stages.contract.ts";

/** What the repo's checks can be asked for by the step the code is about to take, and what each step runs (slice-003a4, Designs 1 and 6). */

/** What a check looks at, one of the list's own words. */
export type UnderReview = Inferred<typeof underReviewSchema>;

export const checkStepSchema = defaultBranded(
  "CheckStep",
  z.enum(["next-edit", "review", "main", "next-day"]),
).schema();
type StepWord = z.input<typeof checkStepSchema>;

const stepCommandSchema = checkCommandSchema.exclude(["e2e", "stress"]);
/** The command that runs a step's checks: the root's, as it was before there was a step. */
export type StepCommand = z.input<typeof stepCommandSchema>;
const COMMAND_OF: Readonly<Record<StepWord, StepCommand>> = {
  "next-edit": "quick",
  review: "check",
  main: "check:all",
  "next-day": "daily",
};
/** Those that can be told to stop at the first failure. */
const CAN_STOP: ReadonlySet<StepCommand> = new Set<StepCommand>(["check", "check:all"]);

/** Whether a run may take what has passed from the cache: dalbo's contract has the words. */
// distinct set: what this program tells, and dalbo's contract what dalbo reads: they meet in a file alone, held to each other by a test.
type CacheUsed = "none" | "allowed" | "not-for-this-step";
const CACHE_OF: Readonly<Record<StepCommand, CacheUsed>> = {
  quick: "allowed",
  check: "allowed",
  "check:all": "none",
  daily: "none",
};

/** What was typed, each word known. */
export interface StepAsked {
  readonly before: StepWord;
  readonly reviewing: readonly UnderReview[];
  readonly cached: ReturnType<typeof Boolean>;
  readonly stopsAtFirst: ReturnType<typeof Boolean>;
}

/** What's to be run for it, and what of the step isn't. */
export interface StepRun {
  readonly is: "runs";
  readonly command: StepCommand;
  readonly runs: readonly [DevCheckType, ...(readonly DevCheckType[])];
  readonly leavesOut: readonly DevCheckType[];
  readonly cache: CacheUsed;
}
export interface StepRefused {
  readonly is: "refused";
  readonly why: ShownWords;
}

const REVIEWED = new Map(
  CHECK_LIST.map(({ name, underReview }) => [
    devCheckTypeSchema.parse(name),
    underReviewSchema.parse(underReview),
  ]),
);
/** `checks` with only those of what's under review; all of them where nothing's said. */
export const reviewingOnly = (
  checks: readonly DevCheckType[],
  reviewing: readonly UnderReview[],
): readonly DevCheckType[] =>
  reviewing.length === 0
    ? checks
    : checks.filter((check) => reviewing.some((each) => each === REVIEWED.get(check)));

/** Why the step can't be run as it was asked; null where it can. */
const cannot = (command: StepCommand, asked: StepAsked): ShownWords | null => {
  if (asked.cached && command !== "check:all")
    return shownWords(
      `checks: ${CACHED} is for --before main alone: ${CACHE_OF[command] === "allowed" ? "this step takes what passed from the cache already" : "this step runs everything afresh"}`,
    );
  if (asked.stopsAtFirst && !CAN_STOP.has(command))
    return shownWords(`checks: ${STOP_AT_FIRST_FAILURE} is for --before review and main`);
  return null;
};

const refused = (why: ShownWords): StepRefused => ({ is: "refused", why });

export const stepRunOf = (asked: StepAsked): StepRun | StepRefused => {
  const command = COMMAND_OF[asked.before];
  const why = cannot(command, asked);
  if (why !== null) return refused(why);
  const all = checksOf(checkCommandSchema.parse(command));
  const [first, ...rest] = reviewingOnly(all, asked.reviewing);
  if (first === undefined)
    return refused(
      shownWords(
        `checks: --before ${asked.before} has no check of ${asked.reviewing.join(" or ")}`,
      ),
    );
  const runs = new Set([first, ...rest]);
  return {
    is: "runs",
    command,
    runs: [first, ...rest],
    leavesOut: all.filter((check) => !runs.has(check)),
    cache: asked.cached ? "not-for-this-step" : CACHE_OF[command],
  };
};

/** The answer to `--offers`: every word it can be asked with, and no place, since it can't be narrowed to one yet (slice-047e). */
export const OFFERS = {
  before: checkStepSchema.options,
  unlessTyped: checkStepSchema.parse("next-edit"),
  reviewing: underReviewSchema.options,
  checks: CHECK_LIST.map(({ name }) => name),
  places: [],
};
