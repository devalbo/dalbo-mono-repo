import { merge, object } from "@optique/core";
import { WHY } from "#src/recording/why.ts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Context } from "#src/adapters/ports.ts";
import { filePathSchema, JSONL_FS } from "dalbo-facts";
import { initStoreSchema, type FoundStore } from "#src/facts/layout/setUp.ts";
import type { StoreConfig, StoreEntry } from "#src/facts/layout/config.ts";
import { type InitSaid, init, type Named } from "#src/commands/store/init/init.ts";
import { lineBreak, message, text } from "@optique/core/message";
import { told } from "./told.ts";
import { jsonFilesAt } from "dalbo-store-json";
import { renderSigned } from "./renderSlices.ts";
import { type Exit, PASSED, settle } from "./args.ts";
import { author } from "./sliceCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { nameOf, valuedOf } from "#src/catalog/parsers.ts";
import { commandWords } from "#src/catalog/said.ts";

const store = valuedOf("store", initStoreSchema, "STORE", JSONL_FS);
/** `--root`, the system of record's folder: `init`'s, and `facts import`'s (slice-012c, item 166). */
export const root = valuedOf("root", filePathSchema, "FOLDER", filePathSchema.parse("docs"));
const initWords = merge(object({ store, root, author }), WHY);

const foundWords = (found: readonly FoundStore[]): ShownWords =>
  shownWords(found.map((each) => `${each.store} at ${each.at.name}`).join(", "));

const entryWords = (entry: StoreEntry): ShownWords => {
  if (entry.type === "parity") {
    const { stores } = entry.config;
    const over = stores.length === 2 ? "pair" : "trio";
    return shownWords(
      `${entry.id}, the ${over} of ${stores.join(", ").replace(/, (?=[^,]+$)/u, " and ")}`,
    );
  }
  const at = `${entry.id} at ${entry.version.name}`;
  return shownWords(entry.type === JSONL_FS ? `${at}, its root ${entry.config.root}` : at);
};

/** Each of a config's stores, in its order. */
const storesWords = ({ stores }: Pick<StoreConfig, "stores">): ShownWords =>
  shownWords(stores.map((each) => entryWords(each)).join("; "));

const say = (ctx: Context, words: ShownWords): void => {
  ctx.print(shownWords(`dalbo: ${words}`));
};

/**
 * The repo's name as `init` wrote it (slice-003a2a, G7); nothing when the store had it; or why it
 * isn't written, the store refusing writes until it's brought up, and what to do.
 */
const printNamed = (ctx: Context, named: Named): void => {
  if (named.is === "written" && named.signed.fact.type === "repoNamed") {
    ctx.print(renderSigned(shownWords(`repo named ${named.signed.fact.repoName}:`), named.signed));
  }
  if (named.is === "refused") {
    const why = message`the repo's name isn't written: ${named.error.code}: ${named.error.message}${lineBreak()}run ${text(`dalbo ${commandWords("init")}`)} again once the store takes writes`;
    ctx.print(told(ctx.say, why, { lead: "dalbo: ", base: "", within: "trouble" }));
  }
};

/** What `init` found, what it did, and the config the folder has now (Design 1). */
const printInit = (ctx: Context, { folder, found, done, named }: InitSaid): Exit => {
  if (done.is === "had") {
    say(ctx, shownWords(`${folder} is set up: ${storesWords(done.config)}`));
    if (named.is !== "written") say(ctx, shownWords("nothing changed"));
    printNamed(ctx, named);
    return PASSED;
  }
  say(
    ctx,
    shownWords(
      found.length === 0
        ? `${folder} holds no store yet`
        : `${folder} holds what an older dalbo made, with no config: ${foundWords(found)}`,
    ),
  );
  if (done.json !== null) {
    const { store: at } = jsonFilesAt(done.json.root);
    say(
      ctx,
      shownWords(
        done.json.made
          ? `made ${JSONL_FS}, whole, at ${at}`
          : `kept ${JSONL_FS} as it is, at ${at}`,
      ),
    );
  }
  for (const made of done.setUp.make) say(ctx, shownWords(`made ${made}, whole`));
  for (const left of done.setUp.left) {
    say(
      ctx,
      shownWords(
        `left ${left} as it is: the config doesn't name it, so commands refuse it until it's moved out of ${folder}`,
      ),
    );
  }
  say(ctx, shownWords(`wrote ${folder}/dalbo-store.json: ${storesWords(done.setUp.config)}`));
  printNamed(ctx, named);
  return PASSED;
};

/** `dalbo init`: the store's folder set up, its config written. */
export const INIT = recorded(nameOf("init"), initWords, async (ctx, asked, cwd) =>
  settle(
    ctx,
    await init(ctx, cwd, {
      author: asked.author ?? null,
      relay: null,
      store: asked.store ?? null,
      root: asked.root ?? null,
    }),
    (said) => printInit(ctx, said),
  ),
);
