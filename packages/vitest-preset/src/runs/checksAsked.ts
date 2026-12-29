import { join } from "node:path";
import { parseArgs } from "node:util";
import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { CACHED } from "#src/daily/checkList.contract.ts";
import { underReviewSchema } from "#src/daily/checkWords.contract.ts";
import { type RunWord, runWordSchema } from "./checkRun.ts";
import { REVIEWING, TOLD_IN, type ToldFile, toldFileSchema } from "./handed.ts";
import { STOP_AT_FIRST_FAILURE } from "./stages.contract.ts";
import {
  checkStepSchema,
  OFFERS,
  type StepAsked,
  type StepCommand,
  type StepRefused,
  type StepRun,
  stepRunOf,
} from "./steps.ts";

/** What `checks.ts` was asked, and what it starts for it (slice-003a4, Designs 1 and 6). */

/** A step's run, with what it's to be started with. */
export interface RunAsked {
  readonly is: "runs";
  readonly run: StepRun;
  readonly asked: StepAsked;
  readonly toldIn: ToldFile | null;
}
type ChecksAsked = RunAsked | StepRefused | { readonly is: "offers" };

const wordsSchema = z
  .object({
    before: checkStepSchema.default(OFFERS.unlessTyped),
    reviewing: z.array(underReviewSchema).default([]),
    cached: z.boolean().default(false),
    "stop-at-first-failure": z.boolean().default(false),
    "told-in": toldFileSchema.nullable().default(null),
  })
  .transform(({ "stop-at-first-failure": stopsAtFirst, "told-in": toldIn, ...asked }) => ({
    asked: { ...asked, stopsAtFirst },
    toldIn,
  }));

const wordsIn = (typed: readonly RunWord[]) =>
  parseArgs({
    args: [...typed],
    options: {
      offers: { type: "boolean" },
      before: { type: "string" },
      reviewing: { type: "string", multiple: true },
      cached: { type: "boolean" },
      "stop-at-first-failure": { type: "boolean" },
      "told-in": { type: "string" },
    },
  }).values;

const refused = (why: ShownWords): StepRefused => ({
  is: "refused",
  why: shownWords(`checks: ${why}`),
});

/** Refused where a word isn't one there is, or where the step can't be run so: nothing is started, and nothing told. */
export const askedIn = (typed: readonly RunWord[]): ChecksAsked => {
  try {
    const { offers = false, ...words } = wordsIn(typed);
    if (offers) return { is: "offers" };
    const read = wordsSchema.safeParse(words);
    if (!read.success) return refused(shownWords(z.prettifyError(read.error)));
    const run = stepRunOf(read.data.asked);
    return run.is === "refused" ? run : { is: "runs", run, ...read.data };
  } catch (error) {
    return refused(shownWords(String(error)));
  }
};

const PROGRAM_OF: Readonly<Record<StepCommand, readonly RunWord[]>> = {
  quick: [runWordSchema.parse("quick.ts")],
  check: [runWordSchema.parse("check.ts"), runWordSchema.parse("check")],
  "check:all": [runWordSchema.parse("check.ts"), runWordSchema.parse("check:all")],
  daily: [runWordSchema.parse("daily.ts")],
};

/** The step's own program in `bin`, started through `checkRun.ts`, so the run has its row in this computer's shared record. */
export const startOf = (
  { run, asked, toldIn }: RunAsked,
  bin: ReturnType<typeof join>,
): readonly [RunWord, ...(readonly RunWord[])] => {
  const [program = "", ...first] = PROGRAM_OF[run.command];
  const words = [
    join(bin, "checkRun.ts"),
    run.command,
    "--",
    "node",
    join(bin, program),
    ...first,
    ...(asked.stopsAtFirst ? [STOP_AT_FIRST_FAILURE] : []),
    ...(asked.cached ? [CACHED] : []),
    ...asked.reviewing.flatMap((each) => [REVIEWING, each]),
    ...(toldIn === null ? [] : [TOLD_IN, toldIn]),
  ];
  return [runWordSchema.parse("node"), ...words.map((word) => runWordSchema.parse(word))];
};
