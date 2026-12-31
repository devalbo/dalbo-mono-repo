import { merge, object, optional, or } from "@optique/core";
import type { InferValue } from "@optique/core/parser";
import { shownWords } from "dalbo-brands";
import {
  branchNameSchema,
  type FilePath,
  filePathSchema,
  purposeSubsliceOf,
  sliceIdSchema,
} from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { author, relay } from "#src/catalog/common.ts";
import { argumentOf, optionOf, valuedOf } from "#src/catalog/parsers.ts";
import { PASSED, refuse, settle, UNABLE } from "#src/cli/args.ts";
import { printStarted, printStartedIn } from "#src/cli/slicePrint.ts";
import type { Usage } from "#src/cli/words.ts";
import { planTitleSchema, shortNameSchema } from "#src/commands/planning/planLines.ts";
import { noPlanGiven, type PurposeStartAsked, startPurpose } from "#src/commands/slicePurpose.ts";
import { type PlanGiven, type StartAsked, startSlice } from "#src/commands/sliceStart.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import type { CommandContext } from "#src/workspace/configPorts.ts";
import { SLICE_START as SETTINGS } from "#src/workspace/sections/sliceStart.ts";
import { planPreparing, purposePreparing } from "./prepared.ts";
import { type Preparing, startIn } from "./startIn.ts";

/** `slice start`'s words, and what each way of starting does with them: by hand, or with `--in`, by dalbo (slice-044). */

const START = "slice start";

/** `slice start`'s plan: a file or a title, one of the two. */
export const PLAN_WORDS = or(
  object({
    planFrom: optionOf("plan-from", filePathSchema, "FILE", filePathSchema.parse("-")),
  }),
  object({
    title: optionOf("title", planTitleSchema, "TITLE", planTitleSchema.parse("-")),
  }),
);

/**
 * What Optique says of a plan given neither, which `runStart` prints: a test holds it to what
 * `PLAN_WORDS` says, so an upgrade that changes it is seen (slice-012b, Design 4).
 */
export const NEITHER_WORDS = shownWords("dalbo: No matching option found.");

// A plan's file or a title, one of the two, refused by Optique as any other argument mistake
// is, its words then the usage (slice-002a3a's plan, amended: devalbo, 2026-12-11, of START-25:
// "go with A, the parser's default").
export const START_WORDS = merge(
  object({
    slice: argumentOf(START, "slice", sliceIdSchema, sliceIdSchema.parse("slice-001")),
    short: valuedOf("short", shortNameSchema, "NAME", shortNameSchema.parse("x")),
    onto: valuedOf("onto", branchNameSchema, "BRANCH", branchNameSchema.parse("main")),
    in: valuedOf("in", filePathSchema, "FOLDER", filePathSchema.parse("-")),
    author,
    relay,
  }),
  // Optional since a purpose subslice's start takes none (slice-003a2a, Design 6); any
  // other's given neither is refused in the parser's words all the same (`runStart`).
  optional(PLAN_WORDS),
);

/** What the parser read of `slice start`. */
type StartWords = InferValue<typeof START_WORDS>;

/** Where a start is run, and who by. */
interface StartRun {
  readonly write: WriteArgs;
  readonly cwd: FilePath;
  readonly usage: Usage;
}

/** What's started: a purpose subslice, or a slice with its plan. */
type Starting = PurposeStartAsked | (StartAsked & { readonly purpose: null });

/** The plan given, or null for neither a file nor a title. */
const planOf = (asked: StartWords): PlanGiven | null => {
  if ("planFrom" in asked) return { planFrom: asked.planFrom, title: null };
  return "title" in asked ? { planFrom: null, title: asked.title } : null;
};

/** What's asked for, or null for a slice given no plan, which a purpose subslice alone may be (slice-003a2a, Design 6). */
const startingOf = (asked: StartWords): Starting | null => {
  const { slice, short = null, onto = null } = asked;
  const plan = planOf(asked);
  const purpose = purposeSubsliceOf(slice);
  if (purpose !== null) {
    return { slice, purpose, onto, short, ...(plan ?? { planFrom: null, title: null }) };
  }
  return plan === null ? null : { slice, purpose, ...plan, short, onto };
};

/** By hand: the rows, and the commands for a person to run. */
const byHand = async (ctx: Context, starting: Starting, { write, cwd }: StartRun) => {
  const made = await (starting.purpose === null
    ? startSlice(ctx, cwd, write, starting)
    : startPurpose(ctx, cwd, write, starting));
  return settle(ctx, made, (started) => {
    printStarted(ctx, starting.slice, started, starting.purpose);
    return PASSED;
  });
};

/** By `--in`: each step run by dalbo, in the folder, its install the workspace's own setting. */
const byDalbo = async (
  ctx: CommandContext,
  starting: Starting,
  folder: FilePath,
  { write, cwd, usage }: StartRun,
) => {
  if (starting.purpose !== null) {
    const none = noPlanGiven(starting);
    if (!none.success) return refuse(ctx, none.error);
  }
  const { install } = await ctx.workspaceConfig.read(SETTINGS);
  const { slice, purpose } = starting;
  const preparing: Preparing =
    starting.purpose === null ? planPreparing(ctx, cwd, starting) : purposePreparing(ctx, starting);
  const made = await startIn(ctx, cwd, write, { slice, folder, install, usage }, preparing);
  return settle(ctx, made, (started) => printStartedIn(ctx, slice, started, { purpose, install }));
};

/**
 * `slice start`: given neither a plan's file nor a title where one's needed, refused as the parser refused it before, its words
 * then the usage (devalbo, 2026-12-11, of START-25: "go with A, the parser's default").
 */
export const runStart = (
  ctx: CommandContext,
  asked: StartWords,
  run: StartRun,
): Promise<ReturnType<typeof refuse>> => {
  const starting = startingOf(asked);
  if (starting === null) {
    // What the parser said of a start given neither, before it took that.
    ctx.print(NEITHER_WORDS);
    ctx.print(shownWords(run.usage));
    return Promise.resolve(UNABLE);
  }
  return asked.in === undefined
    ? byHand(ctx, starting, run)
    : byDalbo(ctx, starting, asked.in, run);
};
