import { join, resolve } from "node:path";
import { shownWords } from "dalbo-brands";
import { type Context, type FilePath, filePathSchema, fileTextSchema } from "../adapters/ports.ts";
import type { DalboFacts, StoredOf } from "../facts/schema.ts";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  type PlanPath,
  planPathSchema,
  planSourceSchema,
  type SliceId,
  type SliceState,
} from "../facts/sliceSchema.ts";
import {
  fillPlan,
  type PlanText,
  planTextSchema,
  readPlan,
  type ShortName,
  shortFromTitle,
} from "./planFile.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signing, type SomeFacts, type SomeSigned, signAndWriteWith } from "./signing.ts";
import { addedIds, factsInEither } from "./sliceAdd.ts";
import { parentOf } from "./sliceIds.ts";
import { type SliceFacts, stateOf } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";

/**
 * `dalbo slice start` (slice-002's plan, Design §1 and §3): run once, by the maintainer. It checks
 * everything before it writes; fills the plan's id and short name in and hashes it; writes it into
 * the working copy at its path (slice-002a1's plan, Design 5); records `sliceStarted` (and
 * `planned`, for a slice with no state yet); and asks `Code` for the branch and its one commit,
 * which for now prints the maintainer's git commands. What git then holds is inferred when it's
 * asked for (`slices`), never recorded.
 */

/** Where plans are kept in the repo, and the template they're written from. */
const PLANS = "docs/dalbo/plans";
const TEMPLATE = join(PLANS, "TEMPLATE.md");

/** The branch a slice at the top starts on. */
export const MAIN = branchNameSchema.parse("main");

/** The states a slice can be started in: none yet, or planned (Interview 2). */
const STARTABLE: readonly (SliceState | null)[] = [null, "planned"];

/** What `dalbo slice start` was given. */
export interface StartAsked {
  readonly slice: SliceId;
  /** The plan's file, as given: from where the command runs. */
  readonly planFrom: FilePath;
  /** `--short`; null takes the plan's, or its title's first three words. */
  readonly short: ShortName | null;
  /** `--onto`: the branch it starts on, for a subslice whose parent has no start recorded. */
  readonly onto: BranchName | null;
}

/** What `slice start` did: the facts written, and the slice's branch and plan. */
export interface Started {
  readonly signed: SomeSigned;
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly plan: PlanPath;
}

/** Everything a start needs, worked out and checked before anything is written. */
interface Prepared {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly ontoCommit: Commit;
  readonly plan: PlanPath;
  readonly text: PlanText;
}

/** A slice's first start, as a slice starts once. */
const startOf = (
  facts: SliceFacts,
  slice: SliceId,
): StoredOf<DalboFacts, "sliceStarted"> | undefined =>
  facts.sliceStarted
    .filter((each) => each.slice === slice)
    .toSorted((a, b) => a.at.localeCompare(b.at))[0];

/** The slice can be started: added, not started yet, with no state or `planned`. */
const startable = (facts: SliceFacts, slice: SliceId): CommandResult<null> => {
  if (!addedIds(facts).has(slice)) {
    return failed("SLICE_NOT_FOUND", shownWords(`no slice ${slice}: add it before starting it`));
  }
  const started = startOf(facts, slice);
  if (started !== undefined) {
    return failed(
      "SLICE_STARTED",
      shownWords(
        `${slice} started already, at ${started.at}, with ${started.plan} on ${started.branch}`,
      ),
    );
  }
  const state = stateOf(facts, slice);
  return STARTABLE.includes(state)
    ? succeeded(null)
    : failed(
        "SLICE_MOVE_INVALID",
        shownWords(
          `${slice} is ${String(state)}: slice start takes a slice with no state or planned`,
        ),
      );
};

/**
 * The branch it starts on (Design §1, amended): `main` at the top; under a parent, the parent's
 * recorded branch, or `--onto` when the parent has none (as slice-002, started by hand). `--onto`
 * given has to agree with what's recorded.
 */
const ontoFor = (facts: SliceFacts, asked: StartAsked): CommandResult<BranchName> => {
  const parent = parentOf(asked.slice);
  const recorded = parent === null ? MAIN : (startOf(facts, parent)?.branch ?? null);
  if (recorded === null) {
    return asked.onto === null
      ? failed(
          "ONTO_INVALID",
          shownWords(`${String(parent)} has no start recorded: give --onto <its branch>`),
        )
      : succeeded(asked.onto);
  }
  return asked.onto === null || asked.onto === recorded
    ? succeeded(recorded)
    : failed("ONTO_INVALID", shownWords(`${asked.slice} starts on ${recorded}, not ${asked.onto}`));
};

/** The plan, read against the template, naming this slice or none yet, and its short name. */
const planFor = async (
  ctx: Context,
  root: FilePath,
  from: FilePath,
  asked: StartAsked,
): Promise<CommandResult<{ readonly text: PlanText; readonly short: ShortName }>> => {
  const file = filePathSchema.parse(resolve(from, asked.planFrom));
  if (!(await ctx.files.exists(file))) {
    return failed("PLAN_INVALID", shownWords(`no plan at ${file}`));
  }
  const template = planTextSchema.parse(
    await ctx.files.readText(filePathSchema.parse(join(root, TEMPLATE))),
  );
  const text = planTextSchema.parse(await ctx.files.readText(file));
  const read = readPlan(template, text);
  if (!read.success) {
    return read;
  }
  const { slice, short, title } = read.data;
  if (slice !== null && slice !== asked.slice) {
    return failed("PLAN_INVALID", shownWords(`the plan names ${slice}, not ${asked.slice}`));
  }
  if (short !== null && asked.short !== null && short !== asked.short) {
    return failed(
      "PLAN_INVALID",
      shownWords(`the plan's short name is ${short}, not --short ${asked.short}`),
    );
  }
  const chosen = asked.short ?? short ?? shortFromTitle(title);
  return chosen === null
    ? failed("PLAN_INVALID", shownWords("the plan's title gives no short name: give --short"))
    : succeeded({ text, short: chosen });
};

/** Every check of Design §3 step 1, and the plan filled in: or the first that fails. */
const prepare = async (
  ctx: Context,
  root: FilePath,
  from: FilePath,
  facts: SliceFacts,
  asked: StartAsked,
): Promise<CommandResult<Prepared>> => {
  const can = startable(facts, asked.slice);
  if (!can.success) {
    return can;
  }
  const onto = ontoFor(facts, asked);
  if (!onto.success) {
    return onto;
  }
  const plan = await planFor(ctx, root, from, asked);
  if (!plan.success) {
    return plan;
  }
  const branch = branchNameSchema.parse(`${asked.slice}-${plan.data.short}`);
  if ((await ctx.code.whereWorkStarts(root, branch)) !== null) {
    return failed("BRANCH_EXISTS", shownWords(`branch ${branch} is there already`));
  }
  const planPath = planPathSchema.parse(`${PLANS}/${branch}.md`);
  if (await ctx.files.exists(filePathSchema.parse(join(root, planPath)))) {
    return failed(
      "PLAN_EXISTS",
      shownWords(`${planPath} is in the working copy already: slice start writes the plan there`),
    );
  }
  const ontoCommit = await ctx.code.whereWorkStarts(root, onto.data);
  if (ontoCommit === null) {
    return failed("BRANCH_NOT_FOUND", shownWords(`no branch ${onto.data} to start on`));
  }
  return succeeded({
    branch,
    onto: onto.data,
    ontoCommit,
    plan: planPath,
    text: fillPlan(plan.data.text, asked.slice, branch),
  });
};

/** The start, and `planned` for a slice with no state yet: the facts `slice start` writes. */
const factsFor = async (
  ctx: Context,
  { at, repo, root }: Signing,
  facts: SliceFacts,
  from: FilePath,
  asked: StartAsked,
  { branch, onto, plan, text }: Prepared,
): Promise<SomeFacts> => {
  const started = {
    type: "sliceStarted",
    repo,
    slice: asked.slice,
    branch,
    onto,
    plan,
    planBlob: await ctx.code.hashOf(root, fileTextSchema.parse(text)),
    from: planSourceSchema.parse(resolve(from, asked.planFrom)),
    at,
  } as const;
  const planned = {
    type: "sliceUpdate",
    repo,
    slice: asked.slice,
    state: "planned",
    owner: null,
    note: null,
    at,
  } as const;
  return stateOf(facts, asked.slice) === null ? [started, planned] : [started];
};

/**
 * `dalbo slice start <slice> --plan-from <file>`: checked, recorded, then the plan written into
 * the working copy and git's commands printed. The plan follows the facts (devalbo, 2026-12-06:
 * "shouldn't the file/plan being written depend on the facts being written?"), so a store refusing
 * them leaves nothing behind. Should the plan's write fail after them, `slices` says the plan isn't
 * in the working copy (R9, cl-albo1's review of 002a).
 */
export const startSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: StartAsked,
): Promise<CommandResult<Started>> => {
  const written = await signAndWriteWith(ctx, from, args, async (signing) => {
    const facts = await factsInEither(signing.stores, signing.repo);
    const prepared = await prepare(ctx, signing.root, from, facts, asked);
    if (!prepared.success) {
      return prepared;
    }
    return succeeded({
      facts: await factsFor(ctx, signing, facts, from, asked, prepared.data),
      extra: { prepared: prepared.data, root: signing.root },
    });
  });
  if (!written.success) {
    return written;
  }
  const { prepared, root } = written.data.extra;
  await ctx.files.writeText(
    filePathSchema.parse(join(root, prepared.plan)),
    fileTextSchema.parse(prepared.text),
  );
  await ctx.code.startSlice(root, {
    slice: asked.slice,
    branch: prepared.branch,
    onto: prepared.ontoCommit,
    planPath: prepared.plan,
  });
  return succeeded({
    signed: written.data.signed,
    branch: prepared.branch,
    onto: prepared.onto,
    plan: prepared.plan,
  });
};
