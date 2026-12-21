import type { Context, FilePath } from "../../../src/adapters/ports.ts";
import { type CommandResult, succeeded } from "../../../src/commands/result.ts";
import { NO_REPO_ID, storeWhereOf } from "../../../src/commands/storeAccess.ts";
import { timestampSchema } from "../../../src/facts/kinds/brands.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import type { MigrationRun } from "../migrate.contract.ts";
import { keyOf } from "../rows/messages.ts";
import { type RunMade, type RunRead, runMaking } from "../rows/write.ts";
import { stagedIn, stagedOrdered, stagedPathsOf, stagedText } from "./folder.ts";
import { stagedHeld, stagedListing, stagedOfMade } from "./rows.ts";

/**
 * A staged run (answer 68): the run's rows made as a store's run makes them, over the folder's staged rows in place of
 * a store's, none opened; the rows it would write staged in `<folder>/<author>.rows.jsonl`, with its earlier staging's,
 * in key's order. The report is the caller's, beside them.
 */

/** Each of the author's messages' files, by key; each seen's inbox line, by its message's id. */
const stagedFrom = (run: RunRead, made: RunMade, me: Agent) => ({
  me,
  paths: new Map<string, FilePath>(
    (run.box?.messages ?? []).map((file) => [keyOf(run.author, file.number), file.path]),
  ),
  inbox: run.box?.inbox?.path ?? null,
  lines: new Map(made.reads.seens.map(({ id, lineAt }) => [String(id), lineAt])),
});

/** The run's rows staged in `folder`: what it made, or its refusal. */
export const stagedMade = async (
  ctx: Context,
  root: FilePath,
  run: MigrationRun,
  read: RunRead,
  folder: FilePath,
): Promise<CommandResult<RunMade>> => {
  const repoId = (await storeWhereOf(ctx, root)).repoId ?? NO_REPO_ID;
  const me = agentSchema.parse(run.author);
  const at = timestampSchema.parse(new Date(ctx.now()).toISOString());
  const staged = await stagedIn(ctx, folder);
  const held = await stagedHeld([...staged.values()].flat(), repoId);
  const made = await runMaking(read)({ me, at, repoId, store: stagedListing(held) });
  if (!made.success) return made;
  const { facts, extra } = made.data;
  const own = [
    ...(staged.get(String(run.author)) ?? []),
    ...(await stagedOfMade(facts ?? [], held, stagedFrom(read, extra, me))),
  ];
  await ctx.files.writeText(stagedPathsOf(folder, run.author).rows, stagedText(stagedOrdered(own)));
  return succeeded(extra);
};
