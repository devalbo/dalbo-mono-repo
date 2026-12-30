import { lineBreak, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import { checkedZip } from "#src/facts/export/manifest.ts";
import type { ZipName } from "#src/facts/export/zip.ts";
import { filePathSchema, type Timestamp } from "dalbo-facts";
import type { StoreConfig, StoreEntry } from "#src/facts/layout/config.ts";
import type { Importing } from "#src/facts/layout/make.ts";
import type { Rebuilding } from "#src/facts/layout/rebuild.ts";
import {
  type Aside,
  type GivenHash,
  givenHashSchema,
  type RebuiltStore,
  type ReviewHash,
  reviewHashOf,
  type Steps,
} from "#src/facts/migrating/steps.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { type Place, storeWhereOf } from "#src/commands/storeAccess.ts";
import { differing } from "./export.ts";
import { build } from "./import.ts";
import { rowsOf, type ZipRows } from "./importRows.ts";
import type { JudgedWhere } from "./judged.ts";
import {
  notReviewed,
  notStarted,
  storeChanged,
} from "#src/commands/store/refusing/rebuildRefusals.ts";
import { differingOf, oldZipOf, sameBytes, type ZipRepo, zipFilesOf } from "./rebuildZips.ts";
import { unreleasedRefusal } from "./refusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import { versionsOf } from "#src/commands/store/migrating/reviewing.ts";

/**
 * `facts migrate`'s second run, `DALBO_STORE=<store> facts migrate --reviewed <hash>` (slice-003a2a,
 * implementation 5), under the folder's lock throughout: the hash held against `new.zip`'s, the store
 * held to `old.zip`'s, a new one built from `new.zip` and checked against it byte for byte, the store
 * held to `old.zip`'s once more, then the old one moved aside, the new one in, and the config's
 * version written last. Stopped between the moves, the next second run makes those that are left.
 */

/** What a second run did, for the CLI to say. */
export interface Rebuilt {
  readonly is: "rebuilt";
  readonly store: RebuiltStore;
  /** Where the old store is now, with the config as it stood and both zips. */
  readonly aside: Aside["aside"];
  readonly madeAt: Timestamp;
  readonly hash: ReviewHash;
  /** The stores still to be rebuilt from the review; none once it's done and its folder removed. */
  readonly left: readonly RebuiltStore[];
}

export type OneStore = Extract<StoreEntry, { readonly type: RebuiltStore }>;

/**
 * An entry a migration brings up in place, backed up first: SQLite's or Evolu's. The JSON store's
 * is read and its claim moved, by itself (slice-012c, Design 7, A).
 */
export const isOneStore = (entry: StoreEntry): entry is OneStore =>
  entry.type === "sqlite" || entry.type === "evolu";

/** A second run's own: whose, which store, its folder's rebuild, and where it stands. */
interface Run {
  readonly ctx: Context;
  readonly place: Place;
  readonly where: JudgedWhere;
  readonly entry: OneStore;
  /** The config with this store at this dalbo's newest version: written last. */
  readonly broughtUp: StoreConfig;
  readonly rebuilding: Rebuilding;
  readonly steps: Steps;
  readonly hash: ReviewHash;
}

/** The moves left made, the config's version written, then the steps: the store's done. */
const finishing = async (run: Run, aside: Aside): Promise<CommandResult<Rebuilt>> => {
  await run.rebuilding.moves(aside);
  await run.ctx.facts.writeConfig(run.where.folder, run.broughtUp);
  const rebuilt = [...run.steps.rebuilt, aside];
  const left = run.steps.stores.filter((store) => !rebuilt.some((done) => done.store === store));
  await (left.length === 0
    ? run.rebuilding.remove()
    : run.rebuilding.writeSteps({ ...run.steps, rebuilt, moving: null }));
  return succeeded({
    is: "rebuilt",
    store: aside.store,
    aside: aside.aside,
    madeAt: run.steps.madeAt,
    hash: run.hash,
    left,
  });
};

/** Refused when the store isn't `old.zip`'s any more: what's built would lose what was written since. */
const unchanged = async (
  run: Run,
  repo: ZipRepo,
  oldZip: Uint8Array,
): Promise<CommandResult<null>> => {
  const rows = await run.ctx.facts.readOld(run.where.folder, run.entry.type);
  const now = await oldZipOf(rows, repo, versionsOf(run.ctx).old);
  if (sameBytes(now, oldZip)) return succeeded(null);
  const apart = differingOf(zipFilesOf(now), zipFilesOf(oldZip));
  return storeChanged(run.entry.type, apart, run.steps, run.where.asMe);
};

/** `new.zip` refused: it isn't as the first run wrote it. */
const unreadable = (run: Run, why: ShownWords): CommandResult<never> =>
  failed(
    "MIGRATE_FAILED",
    message`new.zip in ${value(run.rebuilding.at)} can't be read: ${why}${lineBreak()}nothing was changed: make the review again`,
  );

/** `new.zip` read, checked against its manifest, and its rows. */
const rowsIn = async (
  run: Run,
  newZip: Uint8Array,
): Promise<
  CommandResult<{ readonly rows: ZipRows; readonly files: ReadonlyMap<ZipName, Uint8Array> }>
> => {
  const checked = await checkedZip(newZip, run.ctx.facts.known);
  if (checked.is === "refused") return unreadable(run, shownWords(checked.why));
  const read = rowsOf(checked.files);
  return read.is === "refused"
    ? unreadable(run, shownWords(read.why))
    : succeeded({ rows: read.rows, files: checked.files });
};

/** The store built from `new.zip` in `dalbo-store-importing/`, and checked: it exports as the zip. */
const built = async (run: Run, newZip: Uint8Array): Promise<CommandResult<Importing>> => {
  const read = await rowsIn(run, newZip);
  if (!read.success) return read;
  const place = { ...run.place, kind: run.entry.type };
  const importing = await run.ctx.facts.importing(run.where.folder, null);
  let changed;
  try {
    await build(run.ctx, place, importing, read.data.rows);
    changed = await differing(run.ctx, place, importing, read.data.files);
  } catch (error) {
    await importing.drop();
    throw error;
  }
  if (changed === null) return succeeded(importing);
  await importing.drop();
  return failed(
    "MIGRATE_FAILED",
    message`the store built from new.zip doesn't export as it: ${changed} differs${lineBreak()}nothing was changed: its rows aren't as dalbo writes them`,
  );
};

/** Built, checked, held to `old.zip`'s once more, then its moves: the store rebuilt. */
const rebuildingStore = async (
  run: Run,
  zips: { readonly oldZip: Uint8Array; readonly newZip: Uint8Array },
): Promise<CommandResult<Rebuilt>> => {
  const { repoId } = await storeWhereOf(run.ctx, run.place.root);
  const repo = { id: repoId, name: run.place.repo };
  const before = await unchanged(run, repo, zips.oldZip);
  if (!before.success) return before;
  const importing = await built(run, zips.newZip);
  if (!importing.success) return importing;
  const still = await unchanged(run, repo, zips.oldZip);
  if (!still.success) {
    await importing.data.drop();
    return still;
  }
  const of = { repo: run.place.repo, id: run.where.repo, store: run.entry.type };
  const aside = { store: run.entry.type, aside: run.rebuilding.aside(of, run.ctx.now()) };
  await run.rebuilding.writeSteps({ ...run.steps, moving: aside });
  return finishing(run, aside);
};

/**
 * The second run, under the lock, for the one store `DALBO_STORE` names: refused with no review, or
 * a hash that isn't its `new.zip`'s; partway, the moves left made; else rebuilt.
 */
export const rebuild = async (
  ctx: Context,
  given: { readonly place: Place; readonly where: JudgedWhere; readonly entry: OneStore },
  broughtUp: StoreConfig,
  hash: GivenHash,
): Promise<CommandResult<Rebuilt>> => {
  const { where } = given;
  const rebuilding = ctx.facts.rebuilding(where.folder);
  const steps = await rebuilding.steps();
  const zips = await rebuilding.zips();
  if (steps === null || zips === null) return notStarted(where.folder, where.asMe);
  const reviewed = await reviewHashOf(zips.newZip);
  if (hash !== givenHashSchema.parse(reviewed))
    return notReviewed(
      hash,
      where.folder,
      steps,
      filePathSchema.parse(`${rebuilding.at}/review.md`),
    );
  const run = { ctx, ...given, broughtUp, rebuilding, steps, hash: reviewed };
  if (steps.moving !== null) return finishing(run, steps.moving);
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  return unreleased === null ? rebuildingStore(run, zips) : unreleasedRefusal(unreleased);
};
