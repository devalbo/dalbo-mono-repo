import type { PagesStaged } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import { type FilePath, filePathSchema, type JsonRoot } from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { withOpened, type WriteArgs } from "#src/commands/storeAccess.ts";
import type { PagesStoreAt } from "#src/adapters/folderPorts.ts";
import { pagesStoreAt } from "#src/pages/render.ts";
import {
  type CheckpointAsked,
  type CheckpointMade,
  type RecordsCheckpoint,
} from "./checkpoint.contract.ts";
import {
  alwaysStaged,
  isTakenAnyway,
  mayStage,
  pageFrom,
  rootFrom,
  type RootFromTop,
} from "./checkpointPaths.ts";
import {
  changedMeanwhile,
  commitRefused,
  gitBusy,
  nothingToCommit,
  notChanged,
  stateRefused,
} from "./checkpointRefusals.ts";
import { changedFileSchema, type Committing, type Staging } from "dalbo-version-control";

/**
 * `records checkpoint` (slice-033b, Design 2): the records committed by one command, while other dalbos write. The pages
 * rendered with the lock shared; then under it, what's changed staged; and committed once it's let go, only if what's
 * staged is still that. So no half-made write is ever in a commit, and no hook runs while a write waits.
 */

/** Where a checkpoint is made: git, the repo's top, and the store in it. */
interface Records {
  readonly ctx: Context;
  readonly top: FilePath;
  /** The store's root from there, `/` after it. */
  readonly from: RootFromTop;
  readonly store: PagesStoreAt;
}

/** The paths asked for with nothing to commit at them: no change, or a file the store never commits. */
const unchangedOf = async ({ ctx, top, from, store }: Records, { paths }: CheckpointAsked) => {
  const files = { from, fileIs: store.fileIs };
  const may = mayStage(files, new Set());
  const found = await ctx.checkpoints.changed(top, paths);
  const changed = new Set(found);
  return [...new Set(paths)].filter(
    (path) =>
      !isTakenAnyway(files, path) && !(changed.has(path) && may(changedFileSchema.parse(path))),
  );
};

/** Under the lock: git looked at again, then all of a checkpoint's changed files staged. */
const stagedUnder = async (
  { ctx, top, from, store }: Records,
  { paths }: CheckpointAsked,
  { pages, keptAmong }: PagesStaged,
): Promise<CommandResult<Staging>> => {
  const state = await ctx.checkpoints.state(top);
  const refused = stateRefused(state);
  if (refused !== null) return refused;
  // Only a page git says has changed can be staged, so no other page's file is read under the lock.
  const paged = pages.map((page) => pageFrom(from, page));
  const found = await ctx.checkpoints.changed(top, paged);
  const changed = new Set(found);
  const kept = await keptAmong(pages.filter((page) => changed.has(pageFrom(from, page))));
  const asked = new Set(paths);
  const left = kept.map((page) => pageFrom(from, page)).filter((path) => !asked.has(path));
  const files = { from, fileIs: store.fileIs };
  const may = mayStage(files, new Set(left.map((path) => changedFileSchema.parse(path))));
  const stage = await ctx.checkpoints.stage(top, [...alwaysStaged(from, pages), ...paths], may);
  return succeeded(stage);
};

/** What this staged, taken out: null, or what's still there when another git holds the index. */
const takenOut = async ({ ctx, top }: Records): Promise<CommandResult<never> | null> => {
  const unstage = await ctx.checkpoints.unstage(top);
  if (unstage === "unstaged") return null;
  const { staged } = await ctx.checkpoints.state(top);
  return gitBusy(staged);
};

/** Another git had the index: what's staged still is read again, where any was. */
const busyWith = async (
  { ctx, top }: Records,
  { stillStaged }: Extract<Staging, { readonly is: "busy" }>,
): Promise<CommandResult<never>> => {
  if (!stillStaged) return gitBusy([]);
  const { staged } = await ctx.checkpoints.state(top);
  return gitBusy(staged);
};

/** A commit not made, said, and nothing of this one left staged but what another staged beside it. */
const notCommitted = async (
  records: Records,
  done: Exclude<Committing, { readonly is: "committed" }>,
): Promise<CommandResult<never>> => {
  if (done.is === "changed") return changedMeanwhile();
  const still = await takenOut(records);
  if (still !== null) return still;
  return done.is === "refused" ? commitRefused(done.words) : gitBusy([]);
};

const checkpointed = async (
  records: Records,
  asked: CheckpointAsked,
): Promise<CommandResult<CheckpointMade>> => {
  const { ctx, top, store } = records;
  const state = await ctx.checkpoints.state(top);
  const refused = stateRefused(state);
  if (refused !== null) return refused;
  const unchanged = await unchangedOf(records, asked);
  if (unchanged.length > 0) return notChanged(unchanged);
  const pages = await store.everyPage(false);
  const staged = await store.staging((found) => stagedUnder(records, asked, found));
  if (!staged.success) return staged;
  if (staged.data.is === "nothing") return nothingToCommit();
  if (staged.data.is === "busy") return busyWith(records, staged.data);
  const { tree, files } = staged.data;
  const done = await ctx.checkpoints.commit(top, asked.subject, tree);
  return done.is === "committed"
    ? succeeded({ commit: done.commit, files, pages })
    : notCommitted(records, done);
};

/** The top of the repo that holds the store, the same wherever the command is run from. */
const topOf = async ({ workingFolder }: Context, root: JsonRoot): Promise<FilePath> => {
  const top = await workingFolder.top(filePathSchema.parse(root));
  if (top === null) throw new Error(`the JSON store's root, ${root}, isn't in a git repo`);
  return top;
};

export const recordsCheckpoint: RecordsCheckpoint = (ctx, from, args: WriteArgs, asked) =>
  withOpened<PagesStoreAt, CheckpointMade>(
    ctx,
    { from, args },
    pagesStoreAt(ctx),
    async (store) => {
      const top = await topOf(ctx, store.root);
      // With no link in it, as git names the top.
      const root = await ctx.files.realPath(filePathSchema.parse(store.root));
      return checkpointed({ ctx, top, from: rootFrom(root, top), store }, asked);
    },
  );
