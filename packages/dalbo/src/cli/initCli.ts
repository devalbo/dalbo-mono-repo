import { merge, object } from "@optique/core";
import { WHY } from "../recording/why.ts";
import { shownWords } from "dalbo-brands";
import { type Context, filePathSchema } from "../adapters/ports.ts";
import { initStoreSchema } from "../facts/layout/setUp.ts";
import type { StoreEntry } from "../facts/layout/config.ts";
import type { FoundStore } from "../facts/layout/setUp.ts";
import { type InitSaid, init, type Named } from "../commands/store/init/init.ts";
import { lineBreak, message, text } from "@optique/core/message";
import { told } from "./told.ts";
import { jsonFilesAt } from "../facts/json/jsonFiles.ts";
import { renderSigned } from "./renderSlices.ts";
import { PASSED, settle } from "./args.ts";
import { author } from "./sliceCli.ts";
import { recorded } from "../recording/recorded.ts";
import { nameOf, valuedOf } from "../catalog/parsers.ts";
import { JSONL_FS } from "../facts/storeWhere.ts";
import { commandWords } from "../catalog/said.ts";

const store = valuedOf("store", initStoreSchema, "STORE", JSONL_FS);
/** `--root`, the system of record's folder: `init`'s, and `facts import`'s (slice-012c, item 166). */
export const root = valuedOf("root", filePathSchema, "FOLDER", filePathSchema.parse("docs"));
const initWords = merge(object({ store, root, author }), WHY);

const foundWords = (found: readonly FoundStore[]): string =>
  found.map((each) => `${each.store} at ${each.at.name}`).join(", ");

const entryWords = (entry: StoreEntry): string => {
  if (entry.type === "parity") {
    const { stores } = entry.config;
    const over = stores.length === 2 ? "pair" : "trio";
    return `${entry.id}, the ${over} of ${stores.join(", ").replace(/, (?=[^,]+$)/u, " and ")}`;
  }
  const at = `${entry.id} at ${entry.version.name}`;
  return entry.type === JSONL_FS ? `${at}, its root ${entry.config.root}` : at;
};

const say = (ctx: Context, words: string): void => {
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
const printInit = (ctx: Context, { folder, found, done, named }: InitSaid): number => {
  if (done.is === "had") {
    say(ctx, `${folder} is set up: ${done.config.stores.map((e) => entryWords(e)).join("; ")}`);
    if (named.is !== "written") say(ctx, "nothing changed");
    printNamed(ctx, named);
    return PASSED;
  }
  say(
    ctx,
    found.length === 0
      ? `${folder} holds no store yet`
      : `${folder} holds what an older dalbo made, with no config: ${foundWords(found)}`,
  );
  if (done.json !== null) {
    const { store: at } = jsonFilesAt(done.json.root);
    say(
      ctx,
      done.json.made ? `made ${JSONL_FS}, whole, at ${at}` : `kept ${JSONL_FS} as it is, at ${at}`,
    );
  }
  for (const made of done.setUp.make) say(ctx, `made ${made}, whole`);
  for (const left of done.setUp.left) {
    say(
      ctx,
      `left ${left} as it is: the config doesn't name it, so commands refuse it until it's moved out of ${folder}`,
    );
  }
  say(
    ctx,
    `wrote ${folder}/dalbo-store.json: ${done.setUp.config.stores.map((e) => entryWords(e)).join("; ")}`,
  );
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
