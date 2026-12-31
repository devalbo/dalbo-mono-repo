import type { PagesFound } from "dalbo-store-interface";
import { lineBreak, message, text } from "@optique/core/message";
import type { Context } from "#src/adapters/ports.ts";
import type { PagesStoreAt } from "#src/adapters/folderPorts.ts";
import type { FilePath } from "dalbo-facts";
import { commandWords, optionNamed } from "#src/catalog/said.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { type Opening, type WriteArgs, withOpened } from "#src/commands/storeAccess.ts";

/** What `pages render` found of each page, whether the slik pages are off, and whether it only looked (`--check`). */
export interface Rendered extends PagesFound {
  readonly check: boolean;
}

/** Opens the store that keeps pages, alone, as its writer; a workspace where none does is refused, as it has no pages. */
export const pagesStoreAt =
  (ctx: Context): Opening<PagesStoreAt> =>
  async (judged, choice) => {
    const store = await ctx.facts.openPages(judged, choice);
    return store === null
      ? failed(
          "JSON_STORE_REQUIRED",
          message`this store keeps no JSON store, and the pages are rendered from its rows${lineBreak()}set one up with ${text(commandWords("init"))} ${optionNamed("root")}, jsonl-fs or the trio, or run it where one is`,
        )
      : succeeded(store);
  };

/**
 * `pages render` (slice-012c, Design 2, R1): every page the JSON store's rows make rendered again,
 * through the write check, a page already what it would write left; with `check`, none written,
 * each missing or stale found. The JSON store opened alone, as its writer, under its lock; a store
 * with none is refused, as it has no pages.
 */
export const renderPages = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  check: boolean,
): Promise<CommandResult<Rendered>> =>
  withOpened<PagesStoreAt, Rendered>(ctx, { from, args }, pagesStoreAt(ctx), async (store) => {
    const pages = await store.everyPage(check);
    return succeeded({ check, ...pages });
  });
