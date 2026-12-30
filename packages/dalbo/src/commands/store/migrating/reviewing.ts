import { shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import {
  defaultLabelsBlob,
  type Timestamp,
  timestampSchema,
  fileTextSchema,
  type Clock,
  type FilePath,
  filePathSchema,
  type MeasureValue,
  measureValueSchema,
} from "dalbo-facts";
import type { Migration } from "dalbo-store-interface";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { type Classified, classify, type OldRows } from "#src/facts/migrating/classify.ts";
import { oldFilesOf } from "#src/facts/migrating/oldFiles.ts";
import { reviewText } from "#src/facts/migrating/review.ts";
import {
  REBUILDS,
  type RebuiltStore,
  type ReviewHash,
  reviewHashOf,
} from "#src/facts/migrating/steps.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { type Place, storeWhereOf } from "#src/commands/storeAccess.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";
import {
  halfDone,
  rowInvalid,
  storesDiffer,
} from "#src/commands/store/refusing/rebuildRefusals.ts";
import { differingOf, newZipOf, oldZipOf, type ZipRepo } from "#src/commands/store/rebuildZips.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";

/**
 * `facts migrate`'s first run (slice-003a2a, implementation 5): under the folder's lock, every store
 * in the config read as version 1 wrote it, the pair's held the same, the rows classified, and four
 * files written to `dalbo-store-migrating/`: `old.zip`, `new.zip`, `review.md` and `steps.json`. No
 * store is changed, and each can still be read by the dalbo before.
 */

/** What the first run made, for the CLI to say. */
export interface Reviewed {
  readonly is: "reviewed";
  /** `review.md`, for a person to read. */
  readonly review: FilePath;
  readonly hash: ReviewHash;
  readonly stores: readonly RebuiltStore[];
  /** The time of the review this one replaces; null when there was none. */
  readonly replaced: Timestamp | null;
  /** The rows read, and the rows made of them. */
  readonly read: MeasureValue;
  readonly made: MeasureValue;
  /** The notes nothing was read in, for a person to look at in the review. */
  readonly notRead: MeasureValue;
}

/** Version 1's last migration and this dalbo's newest: what each zip's manifest names. */
export const versionsOf = (
  ctx: Context,
): { readonly old: Migration | undefined; readonly current: Migration | undefined } => {
  const at = ctx.facts.known.findIndex(({ name }) => name === REBUILDS);
  return { old: ctx.facts.known[at - 1], current: ctx.facts.known.at(-1) };
};

/** The stores a config names, each once: the pair's two, or the one. */
export const storesOfConfig = (config: StoreConfig): readonly RebuiltStore[] =>
  config.stores.flatMap((entry) =>
    entry.type === "sqlite" || entry.type === "evolu" ? [entry.type] : [],
  );

/** A time as a fact keeps it, to the millisecond. */
export const timestampOf = (ms: ReturnType<Clock["now"]>): Timestamp =>
  timestampSchema.parse(new Date(ms).toISOString());

const NONE: OldRows = { slice: [], sliceUpdate: [], sliceStarted: [] };

/** Each store's rows; the last's, when each holds what the one before it does, else refused. */
const readAll = async (
  ctx: Context,
  where: JudgedWhere,
  stores: readonly RebuiltStore[],
): Promise<CommandResult<OldRows>> => {
  const read = await Promise.all(stores.map((store) => ctx.facts.readOld(where.folder, store)));
  const files = read.map((rows) => oldFilesOf(rows));
  for (const [at, other] of files.slice(1).entries()) {
    const differing = differingOf(files.slice(at, at + 1).flat(), other);
    if (differing.onlyFirst + differing.onlySecond > 0) {
      const pair = stores.slice(at, at + 2);
      return storesDiffer(pair, differing, versionsOf(ctx).old?.name, where.asMe);
    }
  }
  return succeeded(read.reduce((_, each) => each, NONE));
};

/**
 * Refused when a store is rebuilt from the review there, or by release. A folder partway is refused
 * before, by `facts migrate`, as by every command.
 */
const mayReview = async (ctx: Context, where: JudgedWhere): Promise<CommandResult<null>> => {
  const steps = await ctx.facts.rebuilding(where.folder).steps();
  if (steps !== null && steps.rebuilt.length > 0) return halfDone(steps, steps.rebuilt, where.asMe);
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  return unreleased === null ? succeeded(null) : unreleasedRefusal(unreleased);
};

/** How many rows were read, how many made of them, and the notes nothing was read in. */
const countsOf = (
  { slice, sliceUpdate, sliceStarted }: OldRows,
  { rows, notRead }: Pick<Extract<Classified, { readonly is: "classified" }>, "rows" | "notRead">,
): Pick<Reviewed, "read" | "made" | "notRead"> => ({
  read: measureValueSchema.parse(slice.length + sliceUpdate.length + sliceStarted.length),
  made: measureValueSchema.parse(rows.length),
  notRead: measureValueSchema.parse(notRead.length),
});

/** The first run, under the lock: the review made, any before it replaced. */
export const review = async (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
  config: StoreConfig,
): Promise<CommandResult<Reviewed>> => {
  const may = await mayReview(ctx, where);
  if (!may.success) return may;
  const stores = storesOfConfig(config);
  const old = await readAll(ctx, where, stores);
  if (!old.success) return old;
  const at = timestampOf(ctx.now());
  const { repoId } = await storeWhereOf(ctx, place.root);
  const repo: ZipRepo = { id: repoId, name: place.repo };
  const by = { repo: { id: place.repoId, name: place.repo }, by: place.me, at };
  const classified = await classify(old.data, { ...by, labelsBlob: await defaultLabelsBlob() });
  if (classified.is === "refused")
    return rowInvalid({ id: classified.id, why: shownWords(classified.why) });
  const versions = versionsOf(ctx);
  const newZip = await newZipOf(classified.rows, repo, versions.current);
  const hash = await reviewHashOf(newZip);
  const rebuilding = ctx.facts.rebuilding(where.folder);
  const before = await rebuilding.steps();
  const oldZip = await oldZipOf(old.data, repo, versions.old);
  await rebuilding.write({
    oldZip,
    newZip,
    review: fileTextSchema.parse(
      reviewText(old.data, classified, {
        at,
        repo: place.repo,
        hash,
        stores,
        asMe: where.asMe,
      }),
    ),
    steps: { madeAt: at, hash, stores, rebuilt: [], moving: null },
  });
  return succeeded({
    is: "reviewed",
    review: filePathSchema.parse(`${rebuilding.at}/review.md`),
    hash,
    stores,
    replaced: before?.madeAt ?? null,
    ...countsOf(old.data, classified),
  });
};
