import { lineBreak, message, text, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Answer, type Choice, type Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  JSONL_FS,
  type JsonRoot,
  jsonRootSchema,
} from "dalbo-facts";
import { optionNamed } from "#src/catalog/said.ts";
import { type Asked, type FoundStore, type InitStore, offersFor } from "#src/facts/layout/setUp.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { InitArgs } from "./init.ts";

/**
 * What `dalbo init` asks, or takes as given (slice-003a2c, Design 6): the store to keep, and the JSON
 * store's root with it. Out of `init.ts` when it passed 300 lines (backlog item 138).
 */

const STORE_WORDS: Readonly<Record<InitStore, ShownWords>> = {
  [JSONL_FS]: shownWords(
    `${JSONL_FS}: files of JSON lines in the repo's system of record, kept in git (recommended)`,
  ),
  sqlite: shownWords("sqlite: one SQLite file"),
  evolu: shownWords("evolu: Evolu's databases, one an author"),
  parity: shownWords("parity: sqlite and evolu, kept equal, for developing dalbo"),
  trio: shownWords("trio: all three, kept equal, for developing dalbo"),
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
      message`which store to set up isn't given, and there's no terminal to ask in${lineBreak()}say it: ${optionNamed("store")} ${text(JSONL_FS)}, sqlite, evolu, parity or trio`,
    );
  }
  const choices: Choice<InitStore>[] = offersFor(found).map((store) => ({
    value: store,
    words: STORE_WORDS[store],
  }));
  const choose = await ctx.ask.choose(shownWords("which store should this repo keep?"), choices);
  return succeeded(choose);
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
  const realPath = await ctx.files.realPath(filePathSchema.parse(path));
  const root = jsonRootSchema.safeParse(realPath);
  return root.success
    ? succeeded(root.data)
    : failed(
        "VALUE_INVALID",
        message`${optionNamed("root")}: ${value(typed)} can't be the JSON store's root${lineBreak()}give a folder in the repo, as docs/dalbo/system-of-record`,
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
      message`the JSON store's root isn't given, and there's no terminal to ask in${lineBreak()}say it, the system of record's folder: ${optionNamed("root")} <folder>`,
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
export const askedFor = async (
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
        message`${optionNamed("root")}: it's the JSON store's, and ${store} keeps none${lineBreak()}leave it out, or give ${optionNamed("store")} ${text(JSONL_FS)} or trio`,
      );
};
