import { lineBreak, message, optionName, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import type { Choice, Context, FilePath } from "../../adapters/ports.ts";
import type { StoreConfig, StoreType } from "../../facts/layout/config.ts";
import type { ConfigRead } from "../../facts/layout/configRead.ts";
import type { FoundStore, SetUp } from "../../facts/layout/setUp.ts";
import { foundIn, offersFor, setUpFor } from "../../facts/layout/setUp.ts";
import type { StoreSeen } from "../../facts/layout/version.ts";
import type { RepoId, StoreFolder } from "../../facts/storeWhere.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { type Place, placeOf, storeWhereOf, type WriteArgs } from "../storeAccess.ts";

/**
 * `dalbo init`: sets a store folder up, the store's part of backlog item 42 (slice-003a2c, Design 1;
 * implementation, choices 3 and 11). It looks, says what it found, asks which store to keep (or
 * takes `--store`), then under the lock looks again, makes what it keeps and isn't there, and
 * writes the config. It changes no store it finds.
 */

/** What `init` did: the config the folder had, or the set-up it wrote. */
export type InitDone =
  | { readonly is: "had"; readonly config: StoreConfig }
  | { readonly is: "set-up"; readonly setUp: SetUp };

/** What `init` says: the folder, what it found there, and what it did. */
export interface InitSaid {
  readonly folder: StoreFolder;
  readonly found: readonly FoundStore[];
  readonly done: InitDone;
}

export interface InitArgs extends WriteArgs {
  readonly store: StoreType | null;
}

/** Another repo's, a newer dalbo's or a mistake: refused as any command refuses it (V46). */
const configRefusal = (
  config: ConfigRead,
  folder: StoreFolder,
  repo: RepoId | null,
): CommandResult<never> | null => {
  if (config.is === "none") return null;
  if (repo !== null && config.repoId !== null && config.repoId !== repo) {
    const name = config.is === "read" ? config.config.repo?.name : undefined;
    return failed(
      "STORE_WRONG_REPO",
      message`the store at ${value(folder)} is ${name ?? "another repo"}'s (${config.repoId}), and this repo's id is ${repo}${lineBreak()}it was copied or renamed into this repo's place: move that folder aside`,
    );
  }
  if (config.is === "read") return null;
  return config.is === "newer"
    ? failed(
        "STORE_DIVERGED",
        message`the store at ${value(folder)} is from a dalbo this one doesn't know: its config says ${"format" in config.what ? `format ${String(config.what.format)}` : `a store of type ${config.what.storeType}`}${lineBreak()}a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside`,
      )
    : failed(
        "STORE_CONFIG_INVALID",
        message`${value(`${folder}/dalbo-store.json`)} isn't a store's config${lineBreak()}${config.lines.join("\n")}${lineBreak()}put it right: dalbo won't change it`,
      );
};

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

const STORE_WORDS: Readonly<Record<StoreType, string>> = {
  sqlite: "sqlite: one SQLite file",
  evolu: "evolu: Evolu's databases, one an author",
  parity: "parity: both, kept equal, for developing dalbo",
};

/** The store to keep: `--store`, or asked in a terminal; neither, refused, saying the flag. */
const askedFor = async (
  ctx: Context,
  args: InitArgs,
  found: readonly FoundStore[],
): Promise<CommandResult<StoreType>> => {
  if (args.store !== null) return succeeded(args.store);
  if (!ctx.ask.inTerminal) {
    return failed(
      "STORE_REQUIRED",
      message`which store to set up isn't given, and there's no terminal to ask in${lineBreak()}say it: ${optionName("--store")} sqlite, evolu or parity`,
    );
  }
  const choices: Choice<StoreType>[] = offersFor(found).map((store) => ({
    value: store,
    words: shownWords(STORE_WORDS[store]),
  }));
  return succeeded(await ctx.ask.choose(shownWords("which store should this repo keep?"), choices));
};

/** Under the lock: a second look, then the stores made and the config written. */
const setUpUnderLock = async (
  ctx: Context,
  place: Place,
  asked: StoreType,
  repo: { readonly id: RepoId; readonly name: Place["repo"] } | null,
): Promise<InitDone> => {
  const seen = await ctx.facts.look(place.folder);
  if (seen.config.is === "read") return { is: "had", config: seen.config.config };
  const setUp = setUpFor(foundIn(seen), asked, ctx.facts.known, repo);
  for (const store of setUp.make) await ctx.facts.make(place.folder, store, place.me);
  await ctx.facts.writeConfig(place.folder, setUp.config);
  return { is: "set-up", setUp };
};

export const init = async (
  ctx: Context,
  from: FilePath,
  args: InitArgs,
): Promise<CommandResult<InitSaid>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) return place;
  const { folder } = place.data;
  const { repoId } = await storeWhereOf(ctx, place.data.root, place.data.kind);
  const seen = await ctx.facts.look(folder);
  const refused = configRefusal(seen.config, folder, repoId) ?? storeRefusal(ctx, seen, folder);
  if (refused !== null) return refused;
  const found = foundIn(seen);
  if (seen.config.is === "read") {
    return succeeded({ folder, found, done: { is: "had", config: seen.config.config } });
  }
  const asked = await askedFor(ctx, args, found);
  if (!asked.success) return asked;
  const repo = repoId === null ? null : { id: repoId, name: place.data.repo };
  const done = await ctx.facts.holdingLock(folder, () =>
    setUpUnderLock(ctx, place.data, asked.data, repo),
  );
  return done.held
    ? succeeded({ folder, found, done: done.value })
    : failed(
        "STORE_LOCKED",
        message`another dalbo is making or migrating the store at ${value(folder)}${lineBreak()}run this again once it's done`,
      );
};
