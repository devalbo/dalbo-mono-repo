import { lineBreak, message, value } from "@optique/core/message";
import { defaultLabelsBlob } from "dalbo-facts";
import { type CommandResult, failed, type Refused, succeeded } from "#src/commands/result.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import type { MigrateLeft } from "#src/facts/migrating/migrateKept.ts";
import type { KeptRewrite } from "#src/facts/migrating/rewriteKept.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import type { MigrateSaid, OneStore, Under } from "./under.ts";

/** Who rewrites an older dalbo's rows, for which migration, its labels naming dalbo's (R8): the run that stopped's, where one did, so its rows are the same ones (slice-062b, Design 6). */
export const rewriterOf = async (place: Place, kept: KeptRewrite | null): Promise<Rewriter> => {
  if (kept !== null) return kept;
  const labelsBlob = await defaultLabelsBlob();
  return { runner: place.me, migration: REWRITES, labelsBlob };
};

type Unusable = Extract<MigrateLeft, { readonly is: "unusable" }>;

/** A file of a stopped run's that can't be gone by, refused by its path: it may hold rows that are nowhere else. */
export const unusable = ({ file, why }: Unusable): Refused => {
  const found = message`what a stopped migrate left: ${value(file)} can't be used: ${why}`;
  const advice = message`nothing was changed: it may hold rows that are nowhere else, so keep it, and finish with the dalbo that wrote it`;
  return failed("MIGRATE_FAILED", message`${found}${lineBreak()}${advice}`);
};

/** What a run that stopped kept of its rewrite, null where none did. */
export const keptIn = async (
  { ctx, where }: Pick<Under, "ctx" | "where">,
  { type }: OneStore,
): Promise<CommandResult<KeptRewrite | null>> => {
  const left = await ctx.facts.rewriteFiles.left(where.folder, type);
  return left.is === "unusable" ? unusable(left) : succeeded(left.is === "left" ? left.kept : null);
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
