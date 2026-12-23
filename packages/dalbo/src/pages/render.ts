import { lineBreak, message, text } from "@optique/core/message";
import type { Context } from "../adapters/ports.ts";
import type { FilePath } from "../facts/basics/paths.ts";
import { commandWords, optionNamed } from "../catalog/said.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { type Opening, type WriteArgs, withOpened } from "../commands/storeAccess.ts";
import type { JsonStore } from "../facts/json/jsonStore.ts";
import type { PagesFound } from "../facts/json/pages/pagesWritten.ts";
import type { DalboFacts } from "../facts/schema.ts";
import { JSONL_FS } from "../facts/storeWhere.ts";

/** What `pages render` found of each page, whether the slik pages are off, and whether it only looked (`--check`). */
export interface Rendered extends PagesFound {
  readonly check: boolean;
}

/** Opens the JSON store alone, as its writer; a store that keeps none is refused, as it has no pages. */
export const jsonStoreOpened =
  (ctx: Context): Opening<JsonStore<DalboFacts>> =>
  async (judged, choice, writer) =>
    writer.holds.includes(JSONL_FS)
      ? succeeded(await ctx.facts.openJson(judged, choice))
      : failed(
          "JSON_STORE_REQUIRED",
          message`this store keeps no JSON store, and the pages are rendered from its rows${lineBreak()}set one up with ${text(commandWords("init"))} ${optionNamed("root")}, jsonl-fs or the trio, or run it where one is`,
        );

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
  withOpened<JsonStore<DalboFacts>, Rendered>(
    ctx,
    { from, args },
    jsonStoreOpened(ctx),
    async (store) => succeeded({ check, ...(await store.everyPage(check)) }),
  );
