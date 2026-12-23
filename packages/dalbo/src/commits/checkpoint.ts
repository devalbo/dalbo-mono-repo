import type { Context } from "../adapters/ports.ts";
import { type FilePath, filePathSchema } from "../facts/basics/paths.ts";
import { type CommandResult, succeeded } from "../commands/result.ts";
import { withOpened, type WriteArgs } from "../commands/storeAccess.ts";
import type { JsonStore } from "../facts/json/jsonStore.ts";
import { type JsonFiles, jsonFilesAt, jsonRootSchema } from "../facts/json/jsonFiles.ts";
import type { PagesStaged } from "../facts/json/pages/pagesStaged.ts";
import type { DalboFacts } from "../facts/schema.ts";
import { jsonStoreOpened } from "../pages/render.ts";
import {
  changedFileSchema,
  type CheckpointAsked,
  type CheckpointMade,
  type Committing,
  type RecordsCheckpoint,
  type Staging,
} from "./checkpoint.contract.ts";
import { alwaysStaged, isTakenAnyway, mayStage, pageFrom, rootFrom } from "./checkpointPaths.ts";
import {
  changedMeanwhile,
  commitRefused,
  gitBusy,
  nothingToCommit,
  notChanged,
  stateRefused,
} from "./checkpointRefusals.ts";

export { gitCheckpoints } from "./gitCheckpoints.ts";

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
  readonly from: string;
  readonly store: JsonStore<DalboFacts>;
  /** Its files, their root with no link in it, as git names the top. */
  readonly files: JsonFiles;
}

/** The paths asked for with nothing to commit at them: no change, or a file the store never commits. */
const unchangedOf = async ({ ctx, top, files }: Records, { paths }: CheckpointAsked) => {
  const may = mayStage(files, top, new Set());
  const changed = new Set(await ctx.checkpoints.changed(top, paths));
  return [...new Set(paths)].filter(
    (path) =>
      !isTakenAnyway(files, top, path) &&
      !(changed.has(path) && may(changedFileSchema.parse(path))),
  );
};

/** Under the lock: git looked at again, then all of a checkpoint's changed files staged. */
const stagedUnder = async (
  { ctx, top, from, files }: Records,
  { paths }: CheckpointAsked,
  { pages, keptAmong }: PagesStaged,
): Promise<CommandResult<Staging>> => {
  const refused = stateRefused(await ctx.checkpoints.state(top));
  if (refused !== null) return refused;
  // Only a page git says has changed can be staged, so no other page's file is read under the lock.
  const paged = pages.map((page) => pageFrom(from, page));
  const changed = new Set(await ctx.checkpoints.changed(top, paged));
  const kept = await keptAmong(pages.filter((page) => changed.has(pageFrom(from, page))));
  const asked = new Set<string>(paths);
  const left = kept.map((page) => pageFrom(from, page)).filter((path) => !asked.has(path));
  const may = mayStage(files, top, new Set(left.map((path) => changedFileSchema.parse(path))));
  return succeeded(await ctx.checkpoints.stage(top, [...alwaysStaged(from, pages), ...paths], may));
};

/** What this staged, taken out: null, or what's still there when another git holds the index. */
const takenOut = async ({ ctx, top }: Records): Promise<CommandResult<never> | null> =>
  (await ctx.checkpoints.unstage(top)) === "unstaged"
    ? null
    : gitBusy((await ctx.checkpoints.state(top)).staged);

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
  const refused = stateRefused(await ctx.checkpoints.state(top));
  if (refused !== null) return refused;
  const unchanged = await unchangedOf(records, asked);
  if (unchanged.length > 0) return notChanged(unchanged);
  const pages = await store.everyPage(false);
  const staged = await store.staging((found) => stagedUnder(records, asked, found));
  if (!staged.success) return staged;
  if (staged.data.is === "nothing") return nothingToCommit();
  if (staged.data.is === "busy") {
    return gitBusy(staged.data.stillStaged ? (await ctx.checkpoints.state(top)).staged : []);
  }
  const { tree, files } = staged.data;
  const done = await ctx.checkpoints.commit(top, asked.subject, tree);
  return done.is === "committed"
    ? succeeded({ commit: done.commit, files, pages })
    : notCommitted(records, done);
};

/** The top of the repo that holds the store, the same wherever the command is run from. */
const topOf = ({ code }: Context, { root }: JsonStore<DalboFacts>): Promise<FilePath> =>
  code.repoRoot(filePathSchema.parse(root)).catch((cause: unknown) => {
    throw new Error(`the JSON store's root, ${root}, isn't in a git repo`, { cause });
  });

export const recordsCheckpoint: RecordsCheckpoint = (ctx, from, args: WriteArgs, asked) =>
  withOpened<JsonStore<DalboFacts>, CheckpointMade>(
    ctx,
    { from, args },
    jsonStoreOpened(ctx),
    async (store) => {
      const top = await topOf(ctx, store);
      const files = jsonFilesAt(
        jsonRootSchema.parse(await ctx.files.realPath(filePathSchema.parse(store.root))),
      );
      return checkpointed({ ctx, top, from: rootFrom(files, top), store, files }, asked);
    },
  );
