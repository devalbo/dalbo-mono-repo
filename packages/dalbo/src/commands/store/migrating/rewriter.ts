import { lineBreak, message, value } from "@optique/core/message";
import { defaultLabelsBlob } from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { OneStore } from "#src/commands/store/rebuilding.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import type { KeptRewrite } from "#src/facts/migrating/rewriteKept.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import type { MigrateSaid, Under } from "./under.ts";

/** Who rewrites an older dalbo's rows, for which migration, its labels naming dalbo's (R8): the run that stopped's, where one did, so its rows are the same ones (slice-062b, Design 6). */
export const rewriterOf = async (place: Place, kept: KeptRewrite | null): Promise<Rewriter> => {
  if (kept !== null) return kept;
  const labelsBlob = await defaultLabelsBlob();
  return { runner: place.me, migration: REWRITES, labelsBlob };
};

/** What a run that stopped kept of its rewrite, null where none did; refused by its path where it can't be gone by, since it may hold rows that are nowhere else. */
export const keptIn = async (
  { ctx, where }: Under,
  { type }: OneStore,
): Promise<CommandResult<KeptRewrite | null>> => {
  const left = await ctx.facts.rewriteFiles.left(where.folder, type);
  if (left.is !== "unusable") return succeeded(left.is === "left" ? left.kept : null);
  const found = message`what a stopped migrate left: ${value(left.file)} can't be used: ${left.why}`;
  const advice = message`nothing was changed: it may hold rows that are nowhere else, so keep it, and finish with the dalbo that wrote it`;
  return failed("MIGRATE_FAILED", message`${found}${lineBreak()}${advice}`);
};

/** Nothing to do. What a stopped run kept is taken away: it stopped once its config was written, all of it done, and the next migration would do an old rewrite again. */
export const isCurrent = async (
  { ctx, where: { folder } }: Under,
  { type: store }: OneStore,
  kept: KeptRewrite | null,
): Promise<CommandResult<MigrateSaid>> => {
  if (kept !== null) await ctx.facts.rewriteFiles.forget(folder, store);
  return succeeded({ folder, store, done: { is: "current" } });
};
