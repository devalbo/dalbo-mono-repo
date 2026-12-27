import { lineBreak, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { basename, dirname, join, resolve } from "node:path";
import { type FilePath, filePathSchema, fileTextSchema, type SliceId } from "dalbo-facts";
import { runSteps } from "#src/adapters/git/runSteps.ts";
import type { StartInto, StepsDone } from "#src/adapters/git/startSteps.contract.ts";
import type { Context } from "#src/adapters/ports.ts";
import { commandWords } from "#src/catalog/said.ts";
import type { Usage } from "#src/cli/words.ts";
import { type CommandError, type CommandResult, succeeded } from "#src/commands/result.ts";
import { checkAndWrite } from "#src/commands/signed/checkedWrites.ts";
import { writeSigned } from "#src/commands/signed/signedCommand.ts";
import type { SomeFacts } from "#src/commands/signing.ts";
import { type SetAsked, type SetDone, updateSlice } from "#src/commands/sliceSet.ts";
import type { Started } from "#src/commands/sliceStart.ts";
import { type HeldStart, parentEnded, startedAlready } from "#src/commands/sliceStartChecks.ts";
import { startable, startRows } from "#src/commands/sliceStarting.ts";
import { SLICE_KINDS, sliceFactsIn, type SliceFacts, stateOf } from "#src/commands/sliceView.ts";
import { withStore, type WriteArgs, type Writer } from "#src/commands/storeAccess.ts";
import { type Found, foundBefore } from "./foundBefore.ts";
import type { InPrepared } from "./prepared.ts";
import { notStartedSince } from "./startsStill.ts";
import { stepsKept } from "./stepsKept.ts";

/**
 * `dalbo slice start <slice> --in <folder>` (slice-044): today's steps, run by dalbo in place of a person. Everything is
 * looked at, then the steps are run with no lock held, so an install keeps nobody waiting; then the lock is taken, the
 * slice looked at again, and the same rows written as `slice start` and `slice set --state building` write (Designs 4 to
 * 7). It removes nothing and pushes nothing, so stopped anywhere it's run again as typed.
 */

/** What `--in` is asked: the slice, the folder as given, and the workspace's install, read from its config. */
export interface StartInAsked extends Pick<StartInto, "install"> {
  readonly slice: SliceId;
  readonly folder: FilePath;
  readonly usage: Usage;
}

/** Works out what to start, from the facts, before anything is made: a plan's, or a purpose subslice's. */
export type Preparing = (
  facts: SliceFacts,
  at: Pick<Writer, "me" | "asMe" | "root"> & { readonly folder: FilePath },
  held: HeldStart | null,
) => Promise<CommandResult<InPrepared>>;

/** What a start by `--in` came to: stopped at a step, or started and being built. */
export type StartedIn =
  | (Extract<StepsDone, { is: "stopped" }> & { readonly folder: FilePath })
  | (Extract<StepsDone, { is: "ran" }> & Started & { readonly building: SetDone });

/** The folder as git will name it: its links followed as far as it's there. */
const folderFrom = async (ctx: Context, from: FilePath, given: FilePath): Promise<FilePath> => {
  const folder = resolve(from, given);
  const parent = await ctx.files.realPath(filePathSchema.parse(dirname(folder)));
  return filePathSchema.parse(join(parent, basename(folder)));
};

/** A refusal once something's made: its own words, then that what was made stays. */
const afterMaking = <T>(error: CommandError, folder: FilePath): CommandResult<T> => ({
  success: false,
  error: {
    ...error,
    message: [
      ...error.message,
      ...message`${lineBreak()}what was made stays, in ${value(folder)}: run this again as typed, and it goes on from there`,
    ],
  },
});

/** The first look: the slice can be started, or its start finished; and what's there already is its own. */
const lookedAt = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  { slice, folder }: Pick<StartInAsked, "slice" | "folder">,
  preparing: Preparing,
) =>
  withStore(ctx, from, args, async (store, writer) => {
    const { rows } = await store.readOnly({
      begins: "now",
      first: () => Promise.resolve(null),
      kinds: SLICE_KINDS,
    });
    const facts = sliceFactsIn(rows, writer.repoId);
    const can = startable(facts, slice, writer.asMe);
    if (!can.success) return can;
    const state = stateOf(facts, slice);
    if (can.data !== null && state !== null && state !== "planned") {
      return startedAlready<never>(can.data, message`it's ${value(state)}: nothing to finish`);
    }
    const prepared = await preparing(facts, { ...writer, folder }, can.data);
    return prepared.success
      ? succeeded({ prepared: prepared.data, held: can.data, writer })
      : prepared;
  });

/** The start's rows and its steps', under the lock, the slice looked at again: another start got in meanwhile is refused. */
const startWritten = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  slice: SliceId,
  { prepared, held }: { readonly prepared: InPrepared; readonly held: HeldStart | null },
  rows: SomeFacts,
) =>
  checkAndWrite(
    ctx,
    { from, args },
    {
      kinds: SLICE_KINDS,
      first: () => Promise.resolve(null),
      check: ({ rows: read, who: { asMe, repoId } }) => {
        const facts = sliceFactsIn(read, repoId);
        const can = notStartedSince(facts, { slice, asMe, had: held });
        return Promise.resolve(can.success ? succeeded(facts) : can);
      },
      make: (facts, signing) => {
        const [first, ...rest] = startRows(signing, facts, slice, {
          ...prepared,
          plan: prepared.plan?.path ?? null,
          planBlob: prepared.plan?.blob ?? null,
        });
        const warning = parentEnded(facts, slice, signing.asMe);
        const extra = { warning, starts: 1 + rest.length };
        return Promise.resolve({ facts: [first, ...rest, ...rows], extra });
      },
    },
  );

/** The steps run, no lock held, and the rows that keep them. */
const stepsRun = async (
  ctx: Context,
  { slice, folder, install, usage }: StartInAsked,
  {
    prepared,
    found,
    writer,
  }: { readonly prepared: InPrepared; readonly found: Found; readonly writer: Writer },
) => {
  const mark = markOf(slice);
  const kept = stepsKept(ctx, slice, usage);
  const { plan, branch } = prepared;
  const done = await ctx.code.startSlice(
    writer.root,
    { slice, branch, onto: found.from, plan, made: found.made, into: { folder, mark, install } },
    runSteps({
      run: ctx.processes.run,
      writeText: ctx.files.writeText,
      planText: plan === null ? null : fileTextSchema.parse(plan.text),
      already: found.already,
      from: found.from,
      began: kept.began,
    }),
  );
  return { done, rows: await kept.rows(writer, done) };
};

/** Git's reason for its lock on the folder while it's being started: how a later try knows it. */
const markOf = (slice: SliceId) => shownWords(`dalbo ${commandWords("slice start")} ${slice}`);

interface Stopping {
  readonly done: Extract<StepsDone, { is: "stopped" }>;
  readonly folder: FilePath;
  readonly rows: SomeFacts;
}

/** Stopped at a step: its times kept, and what was made left there. */
const stoppedKept = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  { done, folder, rows }: Stopping,
): Promise<CommandResult<StartedIn>> => {
  const kept = await writeSigned(ctx, { from, args }, rows);
  if (kept.success) return succeeded({ ...done, folder });
  const said = message`it stopped at ${value(done.at)}: ${done.said}${lineBreak()}`;
  return afterMaking({ ...kept.error, message: [...said, ...kept.error.message] }, folder);
};

export const startIn = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  given: StartInAsked,
  preparing: Preparing,
): Promise<CommandResult<StartedIn>> => {
  const { slice } = given;
  const folder = await folderFrom(ctx, from, given.folder);
  const asked = { ...given, folder };
  const looked = await lookedAt(ctx, from, args, asked, preparing);
  if (!looked.success) return looked;
  const { prepared, held, writer } = looked.data;
  const { root } = writer;
  const looking = { ...prepared, root, slice, folder, mark: markOf(slice) };
  const found = await foundBefore(ctx, looking);
  if (!found.success) return found;
  const { done, rows } = await stepsRun(ctx, asked, { prepared, found: found.data, writer });
  if (done.is === "stopped") return stoppedKept(ctx, from, args, { done, folder, rows });
  const started = await startWritten(ctx, from, args, slice, { prepared, held }, rows);
  if (!started.success) return afterMaking(started.error, folder);
  const state: SetAsked = { slice, state: "building", owner: null, note: null };
  const building = await updateSlice(ctx, from, args, state);
  if (!building.success) return afterMaking(building.error, folder);
  const { warning, starts } = started.data.extra;
  const { already } = found.data;
  const [first, ...rest] = started.data.signed;
  return succeeded({
    is: "ran",
    already: held === null ? already : [...already, "write-start"],
    from: found.data.from,
    branch: prepared.branch,
    onto: prepared.onto,
    folder,
    plan: prepared.plan?.path ?? null,
    signed: [first, ...rest.slice(0, starts - 1)],
    building: building.data,
    warning,
  });
};
