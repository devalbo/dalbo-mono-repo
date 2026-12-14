import { merge, object } from "@optique/core";
import { WHY } from "../recording/why.ts";
import { shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import { storeTypeSchema } from "../facts/layout/config.ts";
import type { StoreEntry } from "../facts/layout/config.ts";
import type { FoundStore } from "../facts/layout/setUp.ts";
import { type InitSaid, init, type Named } from "../commands/store/init.ts";
import { lineBreak, message } from "@optique/core/message";
import { told } from "./told.ts";
import { renderSigned } from "./renderSlices.ts";
import { PASSED, settle, valued } from "./args.ts";
import { author } from "./sliceCli.ts";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { recorded } from "../recording/recorded.ts";
import { safe } from "../recording/marks.ts";

const store = safe(valued("--store", storeTypeSchema, "STORE", "sqlite"));
const initWords = merge(object({ store, author }), WHY);

const foundWords = (found: readonly FoundStore[]): string =>
  found.map((each) => `${each.store} at ${each.at.name}`).join(", ");

const entryWords = (entry: StoreEntry): string =>
  entry.type === "parity"
    ? `${entry.id}, the pair of ${entry.config.stores.join(" and ")}`
    : `${entry.id} at ${entry.version.name}`;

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
    const why = message`the repo's name isn't written: ${named.error.code}: ${named.error.message}${lineBreak()}run dalbo init again once the store takes writes`;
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

/** `dalbo init` (slice-003a2c, Design 1). */
/** `dalbo init`: the store's folder set up, its config written. */
export const INIT = recorded(commandNameSchema.parse("init"), initWords, async (ctx, asked, cwd) =>
  settle(
    ctx,
    await init(ctx, cwd, {
      author: asked.author ?? null,
      relay: null,
      store: asked.store ?? null,
    }),
    (said) => printInit(ctx, said),
  ),
);
