import { lineBreak, message, optionName, text, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import {
  type Answer,
  type Choice,
  type Context,
  type FilePath,
  filePathSchema,
} from "../../adapters/ports.ts";
import { jsonFilesAt, type JsonRoot, jsonRootSchema } from "../../facts/json/jsonFiles.ts";
import { jsonRootOf, type StoreConfig } from "../../facts/layout/config.ts";
import type { JsonMade } from "../../facts/layout/make.ts";
import { whyOf } from "../../facts/storeWriteError.ts";
import { madeStoreOf } from "../../facts/layout/version.ts";
import type { FoundStore, SetUp } from "../../facts/layout/setUp.ts";
import {
  type Asked,
  foundIn,
  type InitStore,
  offersFor,
  setUpFor,
} from "../../facts/layout/setUp.ts";
import type { StoreSeen } from "../../facts/layout/version.ts";
import type { RepoId, StoreFolder } from "../../facts/storeWhere.ts";
import { type CommandError, type CommandResult, failed, succeeded } from "../result.ts";
import { configIn, lockedRefusal } from "./judged.ts";
import { partwayIn } from "./rebuildRefusals.ts";
import { type Place, placeOf, storeWhereOf, type WriteArgs } from "../storeAccess.ts";
import { repoNameSchema } from "../../facts/kinds/brands.ts";
import { newestFirst, ofRepo } from "../factRows.ts";
import { type Signed, signAndMaybeWrite } from "../signing.ts";
import { JSONL_FS } from "../../facts/storeWhere.ts";

/**
 * `dalbo init`: sets a store folder up, the store's part of backlog item 42 (slice-003a2c, Design 1;
 * implementation, choices 3 and 11). It looks, says what it found, asks which store to keep (or
 * takes `--store`), then under the lock looks again, makes what it keeps and isn't there, and
 * writes the config. It changes no store it finds.
 */

/** What `init` did: the config the folder had, or the set-up it wrote. */
export type InitDone =
  | { readonly is: "had"; readonly config: StoreConfig }
  | {
      readonly is: "set-up";
      readonly setUp: SetUp;
      /** The JSON store, where it's kept: made, or there already. */
      readonly json: JsonMade | null;
    };

/** What `init` says: the folder, what it found there, and what it did. */
export interface InitSaid {
  readonly folder: StoreFolder;
  readonly found: readonly FoundStore[];
  readonly done: InitDone;
  /** The repo's name: written (`repoNamed`), there already, or not written, the store refusing it. */
  readonly named: Named;
}

/**
 * What became of the repo's name (slice-003a2a, G7): written; there already; or refused, as a
 * store not brought up refuses every write, which leaves `init` itself done.
 */
export type Named =
  | { readonly is: "written"; readonly signed: Signed }
  | { readonly is: "there" }
  | { readonly is: "refused"; readonly error: CommandError };

export interface InitArgs extends WriteArgs {
  readonly store: InitStore | null;
  /** `--root`: the system of record's folder, as typed; the JSON store goes in its `store/`. */
  readonly root: FilePath | null;
}

/** A SQLite file found that can't be read, or holds a migration this dalbo doesn't know. */
const storeRefusal = (
  ctx: Context,
  seen: StoreSeen,
  folder: StoreFolder,
): CommandResult<never> | null => {
  if (typeof seen.sqlite !== "object") return null;
  if ("unreadable" in seen.sqlite) {
    return failed(
      "STORE_UNREADABLE",
      message`${value(`${folder}/dalbo-db.sqlite`)} isn't a SQLite database: ${seen.sqlite.unreadable}${lineBreak()}move it aside, then run this again`,
    );
  }
  const { known } = ctx.facts;
  const unknown = seen.sqlite.migrations.find((m, at) => {
    const ours = known.at(at);
    return ours === undefined || ours.name !== m.name || ours.hash !== m.hash;
  });
  return unknown === undefined
    ? null
    : failed(
        "STORE_DIVERGED",
        message`the store at ${value(folder)} is from a dalbo this one doesn't know: its migration ${unknown.name}${lineBreak()}a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside`,
      );
};

const STORE_WORDS: Readonly<Record<InitStore, string>> = {
  [JSONL_FS]: `${JSONL_FS}: files of JSON lines in the repo's system of record, kept in git (recommended)`,
  sqlite: "sqlite: one SQLite file",
  evolu: "evolu: Evolu's databases, one an author",
  parity: "parity: sqlite and evolu, kept equal, for developing dalbo",
  trio: "trio: all three, kept equal, for developing dalbo",
};

/** The store to keep: `--store`, or asked in a terminal; neither, refused, saying the flag. */
const storeAsked = async (
  ctx: Context,
  args: InitArgs,
  found: readonly FoundStore[],
): Promise<CommandResult<InitStore>> => {
  if (args.store !== null) return succeeded(args.store);
  if (!ctx.ask.inTerminal) {
    return failed(
      "STORE_REQUIRED",
      message`which store to set up isn't given, and there's no terminal to ask in${lineBreak()}say it: ${optionName("--store")} ${text(JSONL_FS)}, sqlite, evolu, parity or trio`,
    );
  }
  const choices: Choice<InitStore>[] = offersFor(found).map((store) => ({
    value: store,
    words: shownWords(STORE_WORDS[store]),
  }));
  return succeeded(await ctx.ask.choose(shownWords("which store should this repo keep?"), choices));
};

/**
 * The JSON store's root, absolute, its links followed: what was typed, from where dalbo was run, `~/`
 * being the home folder, as a shell would have read it, where none did.
 */
const rootOf = async (
  ctx: Context,
  from: FilePath,
  typed: FilePath | Answer,
): Promise<CommandResult<JsonRoot>> => {
  const whole = typed.startsWith("~/") ? `${ctx.env.home}${typed.slice(1)}` : typed;
  const path = whole.startsWith("/") ? whole : `${from}/${whole}`;
  const root = jsonRootSchema.safeParse(await ctx.files.realPath(filePathSchema.parse(path)));
  return root.success
    ? succeeded(root.data)
    : failed(
        "VALUE_INVALID",
        message`${optionName("--root")}: ${value(typed)} can't be the JSON store's root${lineBreak()}give a folder in the repo, as docs/dalbo/system-of-record`,
      );
};

/** The root: `--root`, or asked in a terminal; neither, refused: it has no default (Design 6). */
const rootAsked = async (
  ctx: Context,
  from: FilePath,
  root: FilePath | null,
): Promise<CommandResult<JsonRoot>> => {
  if (root !== null) return rootOf(ctx, from, root);
  if (!ctx.ask.inTerminal) {
    return failed(
      "ROOT_REQUIRED",
      message`the JSON store's root isn't given, and there's no terminal to ask in${lineBreak()}say it, the system of record's folder: ${optionName("--root")} <folder>`,
    );
  }
  return rootOf(
    ctx,
    from,
    await ctx.ask.text(
      shownWords(
        "which folder is this repo's system of record? the JSON store goes in its store/:",
      ),
    ),
  );
};

/** What to keep, and the JSON store's root with it; a root given for no JSON store is refused. */
const askedFor = async (
  ctx: Context,
  from: FilePath,
  args: InitArgs,
  found: readonly FoundStore[],
): Promise<CommandResult<Asked>> => {
  const asked = await storeAsked(ctx, args, found);
  if (!asked.success) return asked;
  const store = asked.data;
  if (store === JSONL_FS || store === "trio") {
    const root = await rootAsked(ctx, from, args.root);
    return root.success ? succeeded({ store, root: root.data }) : root;
  }
  return args.root === null
    ? succeeded({ store })
    : failed(
        "VALUE_INVALID",
        message`${optionName("--root")}: it's the JSON store's, and ${store} keeps none${lineBreak()}leave it out, or give ${optionName("--store")} ${text(JSONL_FS)} or trio`,
      );
};

/** The JSON store's folder made, before any other store, so a root that can't be leaves nothing made. */
const jsonMade = async (
  ctx: Context,
  folder: StoreFolder,
  config: StoreConfig,
): Promise<CommandResult<JsonMade | null>> => {
  const root = jsonRootOf(config);
  if (root === null) return succeeded(null);
  try {
    return succeeded(await ctx.facts.makeJson(madeStoreOf(folder, config)));
  } catch (error) {
    return failed(
      "VALUE_INVALID",
      message`${optionName("--root")}: ${value(jsonFilesAt(root).store)} can't be made: ${whyOf(error)}${lineBreak()}give a folder you can write in`,
    );
  }
};

/** Under the lock: a second look, then the stores made and the config written. */
const setUpUnderLock = async (
  ctx: Context,
  place: Place,
  asked: Asked,
  repo: { readonly id: RepoId; readonly name: Place["repo"] } | null,
): Promise<CommandResult<InitDone>> => {
  const seen = await ctx.facts.look(place.folder);
  if (seen.config.is === "read") return succeeded({ is: "had", config: seen.config.config });
  const setUp = setUpFor(foundIn(seen), asked, ctx.facts.known, repo);
  const json = await jsonMade(ctx, place.folder, setUp.config);
  if (!json.success) return json;
  for (const store of setUp.make) await ctx.facts.make(place.folder, store, place.me);
  await ctx.facts.writeConfig(place.folder, setUp.config);
  return succeeded({ is: "set-up", setUp, json: json.data });
};

/**
 * The repo's name, written as `repoNamed` (slice-003a2a, G7): for a store with none, or when the
 * repo goes by another name now; nothing when its newest is this one. A store set up already, by
 * an older dalbo, is named too.
 */
const nameRepo = async (ctx: Context, from: FilePath, args: WriteArgs): Promise<Named> => {
  const named = await signAndMaybeWrite(ctx, from, args, async ({ at, repo, repoId, store }) => {
    const [newest] = ofRepo(await store.list("repoNamed"), repoId).toSorted(newestFirst);
    const repoName = repoNameSchema.parse(repo);
    return succeeded(
      newest?.repoName === repoName
        ? { facts: null, extra: null }
        : {
            facts: [{ type: "repoNamed", repoId, atTime: at, repoName }] as const,
            extra: null,
          },
    );
  });
  if (!named.success) return { is: "refused", error: named.error };
  const [signed] = named.data.signed ?? [];
  return signed === undefined ? { is: "there" } : { is: "written", signed };
};

/**
 * The set-up, then the repo's name, under one hold of the folder's lock, so two `init`s at once never
 * both find no name and write one (slice-022a, A16); refused when another dalbo kept it past the wait.
 */
const namedUnderLock = async (
  ctx: Context,
  folder: StoreFolder,
  from: FilePath,
  args: WriteArgs,
  setUp: () => Promise<CommandResult<Omit<InitSaid, "named">>>,
): Promise<CommandResult<InitSaid>> => {
  const done = await ctx.facts.holdingLock(folder, async (hold) => {
    const said = await setUp();
    if (!said.success) return said;
    return succeeded({ ...said.data, named: await nameRepo(ctx, from, { ...args, held: hold }) });
  });
  return done.held ? done.value : lockedRefusal(folder);
};

export const init = async (
  ctx: Context,
  from: FilePath,
  args: InitArgs,
): Promise<CommandResult<InitSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const { folder } = place.data;
  const { repoId } = await storeWhereOf(ctx, place.data.root);
  const partway = await partwayIn(ctx, folder, place.data.asMe);
  if (!partway.success) return partway;
  const seen = await ctx.facts.look(folder);
  const config = configIn(seen.config, folder, repoId);
  if (!config.success) return config;
  const found = foundIn(seen);
  if (config.data !== null) {
    const had = succeeded({ folder, found, done: { is: "had", config: config.data } } as const);
    return namedUnderLock(ctx, folder, from, args, () => Promise.resolve(had));
  }
  const refused = storeRefusal(ctx, seen, folder);
  if (refused !== null) return refused;
  const asked = await askedFor(ctx, from, args, found);
  if (!asked.success) return asked;
  const repo = repoId === null ? null : { id: repoId, name: place.data.repo };
  return namedUnderLock(ctx, folder, from, args, async () => {
    const done = await setUpUnderLock(ctx, place.data, asked.data, repo);
    return done.success ? succeeded({ folder, found, done: done.data }) : done;
  });
};
