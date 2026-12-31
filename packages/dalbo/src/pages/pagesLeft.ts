import type { PagesCameTo } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import type { JsonChoice } from "#src/adapters/folderPorts.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { whyOf } from "dalbo-facts";
import { leftWords } from "#src/pages/templates/leftWords.ts";

/** What a command does of its pages once its facts are kept: nothing refuses it then, so what stops it is said, and the pages are the next write's. */
export const orLeft = async <R>(ctx: Context, pages: () => Promise<R>): Promise<R | null> => {
  try {
    return await pages();
  } catch (error) {
    const words = leftWords(whyOf(error));
    ctx.printError(ctx.sayError(words));
    return null;
  }
};

/**
 * The pages of what a command wrote under the store's hold, once it has let that go (slice-033c, Design 13a): `facts copy`'s
 * and `facts migrate`'s, whose JSON store was opened under the hold and so left them.
 */
export const pagesLeft = (
  ctx: Context,
  judged: JudgedStore,
  as: JsonChoice,
): Promise<PagesCameTo | null> =>
  orLeft(ctx, async () => {
    await using store = await ctx.facts.openPages(judged, as);
    const left = await store?.pagesLeft();
    return left ?? null;
  });
