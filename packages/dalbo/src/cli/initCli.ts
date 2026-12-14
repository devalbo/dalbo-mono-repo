import { constant, object } from "@optique/core";
import { shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import { storeTypeSchema } from "../facts/layout/config.ts";
import type { StoreEntry } from "../facts/layout/config.ts";
import type { FoundStore } from "../facts/layout/setUp.ts";
import { type InitSaid, init } from "../commands/store/init.ts";
import type { Signed } from "../commands/signing.ts";
import { renderSigned } from "./renderSlices.ts";
import { type Handler, PASSED, settle, taking, valued } from "./args.ts";
import { author, USAGE } from "./sliceCli.ts";

const store = valued("--store", storeTypeSchema, "STORE", "sqlite");
const initWords = object({ asked: constant("init"), store, author });

const foundWords = (found: readonly FoundStore[]): string =>
  found.map((each) => `${each.store} at ${each.at.name}`).join(", ");

const entryWords = (entry: StoreEntry): string =>
  entry.type === "parity"
    ? `${entry.id}, the pair of ${entry.config.stores.join(" and ")}`
    : `${entry.id} at ${entry.version.name}`;

const say = (ctx: Context, words: string): void => {
  ctx.print(shownWords(`dalbo: ${words}`));
};

/** The repo's name as `init` wrote it (slice-003a2a, G7), or nothing when the store had it. */
const printNamed = (ctx: Context, named: Signed | null): void => {
  if (named !== null && named.fact.type === "repoNamed") {
    ctx.print(renderSigned(shownWords(`repo named ${named.fact.repoName}:`), named));
  }
};

/** What `init` found, what it did, and the config the folder has now (Design 1). */
const printInit = (ctx: Context, { folder, found, done, named }: InitSaid): number => {
  if (done.is === "had") {
    say(ctx, `${folder} is set up: ${done.config.stores.map((e) => entryWords(e)).join("; ")}`);
    if (named === null) say(ctx, "nothing changed");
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
export const INIT_HANDLERS: Readonly<Record<"init", Handler>> = {
  init: taking(initWords, USAGE, async (ctx, asked, cwd) =>
    settle(
      ctx,
      await init(ctx, cwd, {
        author: asked.author ?? null,
        relay: null,
        store: asked.store ?? null,
      }),
      (said) => printInit(ctx, said),
    ),
  ),
};
