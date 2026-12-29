import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  STORE_FILES,
  type StoreFolder,
  timestampSchema,
  whyOf,
} from "dalbo-facts";
import type { Context, ToolArg } from "#src/adapters/ports.ts";
import type { RunStart } from "#src/commands/check/running/recorded.ts";
import { storeFolderOf } from "#src/commands/storeAccess.ts";
import { authorOf } from "#src/commands/storeChoice.ts";
import { machineNameOf } from "#src/recording/conditions.ts";
import { startedCommandOf, treeSeen, typedInFolderOf, worktreeNameOf } from "./whereRun.ts";

/** What a run was as it began, looked at before the program is started (slice-003a4, Designs 3 and 4): or why it can't be recorded, which stops no check. */

export interface RunAsked {
  readonly root: FilePath;
  readonly cwd: FilePath;
  readonly before: RunStart["before"];
  readonly author: RunStart["who"] | null;
  /** The program, and every word it's given. */
  readonly words: readonly ToolArg[];
}

export type StartSeen =
  | { readonly is: "seen"; readonly start: RunStart; readonly folder: StoreFolder }
  | { readonly is: "not"; readonly why: ShownWords };

const not = (why: Parameters<typeof shownWords>[0]): StartSeen => ({
  is: "not",
  why: shownWords(why),
});

const startOf = async (
  ctx: Context,
  who: RunStart["who"],
  { root, cwd, before, words }: RunAsked,
): Promise<RunStart> => {
  const { newRun, computer, typedIn, runFor } = ctx.checks;
  const tree = await treeSeen(ctx.workingFolder, root);
  return {
    run: newRun(),
    who,
    at: timestampSchema.parse(new Date(ctx.now()).toISOString()),
    ...tree,
    machineName: machineNameOf(ctx.env),
    worktreeName: worktreeNameOf(root),
    before,
    runFor,
    startedCommand: startedCommandOf(root, words),
    typedInFolder: typedInFolderOf(root, typedIn ?? cwd),
    ...computer(),
  };
};

export const startSeen = async (ctx: Context, asked: RunAsked): Promise<StartSeen> => {
  const who = authorOf(ctx, asked.author);
  if (!who.success) return not("nobody's name is known: DALBO_AUTHOR names who runs it");
  try {
    const folder = await storeFolderOf(ctx, asked.root);
    const config = filePathSchema.parse(`${folder}/${STORE_FILES.config}`);
    const isSetUp = await ctx.files.exists(config);
    if (!isSetUp) return not("this repo has no store set up, so there's nowhere to keep its log");
    const start = await startOf(ctx, who.data, asked);
    return { is: "seen", start, folder };
  } catch (error) {
    return not(whyOf(error));
  }
};
