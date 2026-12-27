import { JUST_BUILT } from "./judged.ts";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  type FactId,
  type Agent,
  JSONL_FS,
  type StoreFolder,
} from "dalbo-facts";
import { checkedZip, type Manifest } from "#src/facts/export/manifest.ts";
import type { ZipName } from "#src/facts/export/zip.ts";
import type { Importing } from "#src/facts/layout/make.ts";
import { type Asked, type InitStore, keptBy, setUpFor } from "#src/facts/layout/setUp.ts";
import { madeStoreOf, type StoreSeen } from "#src/facts/layout/version.ts";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { jsonFilesAt, type JsonRoot, type PageOf } from "dalbo-store-json";
import { optionNamed, suggested } from "#src/catalog/said.ts";
import { askedFor } from "#src/commands/store/init/asked.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { type Place, placeOf, storeWhereOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import { builtKindOf } from "#src/commands/storeChoice.ts";
import { type Building, differing, kindFilesOf } from "./export.ts";
import { olderRowsOf, rowsOf, type RowsRead, type ZipRows } from "./importRows.ts";
import { rewriterOf } from "./migrate.ts";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { slowRefused } from "./refusals.ts";
import { orLeft } from "#src/pages/pagesLeft.ts";

/**
 * `dalbo facts import <zip>` (slice-003a2d, Designs 3 to 5): a new store built from an export, in a
 * folder with none, as `DALBO_STORE` names it, each author's rows written as theirs (Design 4's
 * amendment). It's built apart, checked by exporting it again, and put in place with its config, as
 * `init` writes one, only once it exports as the zip; refused, nothing is kept.
 */

/** What `facts import` built: from which zip, into which folder, which store, and its rows. */
export interface Imported {
  readonly from: FilePath;
  readonly into: StoreFolder;
  readonly kind: InitStore;
  readonly authors: readonly Agent[];
  readonly counts: ZipRows["counts"];
  /** Each old id's new one, of an older dalbo's zip's rows rewritten (slice-012c, R8). */
  readonly ids: ReadonlyMap<FactId, FactId>;
  /** The JSON store's root and its pages, rendered once it's in place; null with none (item 166). */
  readonly json: { readonly root: JsonRoot; readonly pages: readonly PageOf[] } | null;
}

/**
 * Where `import` builds, and which store: `DALBO_STORE` read as a type, as there's no config yet,
 * with the JSON store's root by `init`'s rules where it keeps one (slice-012c, item 166).
 */
type Into = Building & { readonly asked: Asked };

/** What's in a folder that holds a store, said; null when it holds none. */
const heldIn = (seen: StoreSeen): ShownWords | null => {
  const held = [
    ...(seen.config.is === "none" ? [] : ["a config"]),
    ...(seen.sqlite === "absent" ? [] : ["dalbo-db.sqlite"]),
    ...(seen.evolu === "absent" ? [] : ["dalbo-db-evolu"]),
  ];
  return held.length === 0 ? null : shownWords(held.join(", "));
};

/**
 * Refused when the folder holds a store, or the JSON store's root a `store/`: import makes a new one
 * only (Design 3; slice-012c, item 166).
 */
const notEmpty = async (ctx: Context, place: Into): Promise<CommandResult<null>> => {
  const held = heldIn(await ctx.facts.look(place.folder));
  if (held !== null) {
    return failed(
      "IMPORT_NOT_EMPTY",
      message`${value(place.folder)} holds a store already: ${held}${lineBreak()}import builds a new store only: name a folder with none in it, with DALBO_STORE_DIR`,
    );
  }
  const store = "root" in place.asked ? jsonFilesAt(place.asked.root).store : null;
  return store === null || !(await ctx.files.exists(filePathSchema.parse(store)))
    ? succeeded(null)
    : failed(
        "IMPORT_NOT_EMPTY",
        message`${value(store)} is there already: the JSON store's${lineBreak()}import builds a new store only: name a root with no store/ in it, with ${optionNamed("root")}`,
      );
};

/**
 * A zip read: its manifest, its rows, and the files the store built from them is to export: the
 * zip's own, or for an older dalbo's, its rows rewritten's; and each old id's new one.
 */
interface ZipRead {
  readonly manifest: Manifest;
  readonly rows: ZipRows;
  readonly files: ReadonlyMap<ZipName, Uint8Array>;
  readonly ids: ReadonlyMap<FactId, FactId>;
}

/**
 * The zip's rows, by the version it was exported at: slice-012c's or later, read as they are, since
 * no migration after it changes a row, only what one may say (slice-033a's); the one before it, read
 * with its kinds and rewritten (slice-012c, R8; round 7, 24: "Rewrite on import"); null for any older.
 */
const rowsAt = async (
  ctx: Context,
  place: Place,
  checked: { readonly manifest: Manifest; readonly files: ReadonlyMap<ZipName, Uint8Array> },
): Promise<RowsRead | null> => {
  const known = ctx.facts.known.map(({ name }) => name);
  const [at, rewrites] = [known.indexOf(checked.manifest.version.name), known.indexOf(REWRITES)];
  if (at === known.length - 1) return rowsOf(checked.files);
  if (rewrites === -1 || at < rewrites - 1) return null;
  return at < rewrites
    ? olderRowsOf(checked.files, await rewriterOf(place))
    : rowsOf(checked.files);
};

/** The zip read, checked against its manifest, and its rows; or why it's refused. */
const zipOf = async (
  ctx: Context,
  place: Place,
  zip: FilePath,
): Promise<CommandResult<ZipRead>> => {
  const refused = (why: ShownWords): CommandResult<never> =>
    failed(
      "IMPORT_INVALID",
      message`${value(zip)} can't be imported: ${why}${lineBreak()}import takes a zip as facts export wrote it, by this dalbo: name another, or export the store again`,
    );
  if (!(await ctx.files.exists(zip))) return refused(shownWords("it isn't there"));
  const checked = await checkedZip(await ctx.files.readBytes(zip), ctx.facts.known);
  if (checked.is === "refused") return refused(shownWords(checked.why));
  const read = await rowsAt(ctx, place, checked);
  if (read === null) {
    return failed(
      "IMPORT_OLDER",
      message`${value(zip)} was exported by an older dalbo, at ${checked.manifest.version.name}${lineBreak()}import it with a dalbo at that version, then bring the store up: ${commandLine(suggested("facts migrate"))}`,
    );
  }
  if (read.is === "refused") return refused(shownWords(read.why));
  const { rows, ids } = read;
  const files =
    ids.size === 0
      ? checked.files
      : new Map(
          kindFilesOf([...rows.byAuthor.values()].flat()).map((file) => [file.name, file.bytes]),
        );
  return succeeded({ manifest: checked.manifest, rows, files, ids });
};

/**
 * Each store kept made in the folder it's built in, then each author's rows kept as theirs; and
 * the JSON store, where it's built with one, every row kept at once (slice-012c, item 166).
 */
export const build = async (
  ctx: Context,
  place: Building,
  importing: Importing,
  rows: ZipRows,
): Promise<void> => {
  for (const store of keptBy(place.kind)) {
    await ctx.facts.make(importing.store.folder, store, place.me);
    for (const [author, kept] of rows.byAuthor) {
      await using opened = await ctx.facts.open(importing.store, {
        kind: store,
        author,
        relay: place.relay,
        held: null,
        stillCurrent: JUST_BUILT,
      });
      await opened.keep(kept);
    }
  }
  if (importing.store.jsonRoot === null) return;
  const { me: author, relay } = place;
  // Under a hold of its own folder's, so its pages are left, and go with its logs to where they're made (slice-033c, Design 13a).
  await ctx.facts.holdingLock(importing.store.folder, async (held) => {
    await using json = await ctx.facts.open(importing.store, {
      kind: JSONL_FS,
      author,
      relay,
      held,
      stillCurrent: JUST_BUILT,
    });
    await json.keep([...rows.byAuthor.values()].flat());
  });
};

/** The zip, and what was read of it. */
interface Importable {
  readonly zip: FilePath;
  readonly read: ZipRead;
}
/** What was imported under the lock, its pages still to be rendered: the config, and the JSON store's root where it keeps one. */
interface ImportedHeld {
  readonly imported: Omit<Imported, "json">;
  readonly config: StoreConfig;
  readonly root: JsonRoot | null;
}

/** Under the lock: the folder looked at again, the store built apart, checked, and put in place. */
const importUnderLock = async (
  ctx: Context,
  place: Into,
  { zip, read }: Importable,
): Promise<CommandResult<ImportedHeld>> => {
  const empty = await notEmpty(ctx, place);
  if (!empty.success) return empty;
  const { repoId } = await storeWhereOf(ctx, place.root);
  const repo = repoId === null ? null : { id: repoId, name: place.repo };
  const { config } = setUpFor([], place.asked, ctx.facts.known, repo);
  const [json = null] = config.stores.flatMap((entry) =>
    entry.type === JSONL_FS ? [{ root: entry.config.root, version: entry.version }] : [],
  );
  // its pages read this flag last, so a wrong config.json at the root is refused before anything's built (slice-043)
  if (json !== null) await ctx.facts.configAt({ ...place, root: json.root }).read(FEATURE_FLAGS);
  const importing = await ctx.facts.importing(place.folder, json);
  let changed;
  try {
    await build(ctx, place, importing, read.rows);
    changed = await differing(ctx, place, importing, read.files);
  } catch (error) {
    await importing.drop();
    throw error;
  }
  if (changed !== null) {
    await importing.drop();
    return failed(
      "IMPORT_CHECK_FAILED",
      message`the store built from ${value(zip)} doesn't export as it: ${changed} differs${lineBreak()}nothing was kept: its rows aren't as dalbo writes them`,
    );
  }
  await importing.done();
  await ctx.facts.writeConfig(place.folder, config);
  const imported = {
    from: zip,
    into: place.folder,
    kind: place.kind,
    authors: [...read.rows.byAuthor.keys()],
    counts: read.rows.counts,
    ids: read.ids,
  };
  return succeeded({ imported, config, root: json?.root ?? null });
};

/**
 * The JSON store's pages, rendered once it's in place and the import has let it go, by `pages render`'s function and the
 * write check (slice-012c, part 8; slice-033c, Design 13a): its root, and each page found; none where they're left for the
 * next write.
 */
const pagesOf = async (
  ctx: Context,
  place: Into,
  { config, root }: Omit<ImportedHeld, "imported">,
): Promise<Imported["json"]> => {
  if (root === null) return null;
  const judged = madeStoreOf(place.folder, config);
  const found = await orLeft(ctx, async () => {
    const as = { author: place.me, held: null, stillCurrent: JUST_BUILT };
    await using store = await ctx.facts.openJson(judged, as);
    return await store.everyPage(false);
  });
  return { root, pages: found?.pages ?? [] };
};

/** Refused when the zip is another repo's: both known, and not the same. */
const otherRepo = async (
  ctx: Context,
  place: Place,
  zip: FilePath,
  manifest: Manifest,
): Promise<CommandResult<null>> => {
  const { repoId } = await storeWhereOf(ctx, place.root);
  const theirs = manifest.repo.id;
  return repoId === null || theirs === null || theirs === repoId
    ? succeeded(null)
    : failed(
        "IMPORT_WRONG_REPO",
        message`${value(zip)} is ${manifest.repo.name}'s store, ${theirs}, and this repo is ${repoId}${lineBreak()}import it in its own repo`,
      );
};

export const importFacts = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs & { readonly root: FilePath | null },
  zip: FilePath,
): Promise<CommandResult<Imported>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const kind = builtKindOf(ctx);
  if (!kind.success) return kind;
  const asked = await askedFor(ctx, from, { ...args, store: kind.data }, []);
  if (!asked.success) return asked;
  const building = { ...place.data, kind: kind.data, asked: asked.data };
  const empty = await notEmpty(ctx, building);
  if (!empty.success) return empty;
  const read = await zipOf(ctx, building, zip);
  if (!read.success) return read;
  const repo = await otherRepo(ctx, building, zip, read.data.manifest);
  if (!repo.success) return repo;
  const done = await ctx.facts.holdingLock(building.folder, () =>
    slowRefused(() => importUnderLock(ctx, building, { zip, read: read.data })),
  );
  if (!done.success) return done;
  const json = await pagesOf(ctx, building, done.data);
  return succeeded({ ...done.data.imported, json });
};
