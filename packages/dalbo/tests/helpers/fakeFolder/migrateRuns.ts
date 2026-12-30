import { type ShownWords, shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import { envValueSchema } from "#src/adapters/ports.ts";
import type { CliWord } from "#src/cli/words.ts";
import { cli, type Ran } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/** `facts migrate` run on the fake, `DALBO_STORE` set to `store`, or unset: its words and code. */
export const migrating = async (
  fake: Fake,
  store: HeldStore | null,
  ...more: readonly ("--author" | "devalbo" | CliWord)[]
): Promise<Ran & { readonly words: ShownWords }> => {
  const env = { ...fake.ctx.env, store: store === null ? null : envValueSchema.parse(store) };
  const done = await cli({ ...fake, ctx: { ...fake.ctx, env } }, "facts", "migrate", ...more);
  return { ...done, words: shownWords(done.printed.join("\n")) };
};
