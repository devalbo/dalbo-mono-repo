import { type ShownWords, shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import { envValueSchema } from "#src/adapters/ports.ts";
import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { type ReviewHash, reviewHashSchema } from "#src/facts/migrating/steps.ts";
import { cli, type Ran } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/** `facts migrate`'s two runs on the fake: the first, for its review's hash, then the one that's given it (slice-003a2a). */

/** What a test may add to `facts migrate`: a flag, who runs it, or a review's hash, right or wrong. */
export type MigrateWord = "--reviewed" | "--author" | "devalbo" | ReviewHash | CliWord;

/** `facts migrate` run on the fake, `DALBO_STORE` set to `store`, or unset: its words and code. */
export const migrating = async (
  fake: Fake,
  store: HeldStore | null,
  ...more: readonly MigrateWord[]
): Promise<Ran & { readonly words: ShownWords }> => {
  const env = { ...fake.ctx.env, store: store === null ? null : envValueSchema.parse(store) };
  const done = await cli({ ...fake, ctx: { ...fake.ctx, env } }, "facts", "migrate", ...more);
  return { ...done, words: shownWords(done.printed.join("\n")) };
};

/** The hash a first run printed, as `--reviewed` takes it. */
export const hashIn = (words: ShownWords): ReviewHash => {
  const { hash } = /--reviewed (?<hash>[0-9a-f]+)/u.exec(words)?.groups ?? {};
  return reviewHashSchema.parse(hash);
};

/** A hash that no review here has, and a word that's no hash at all. */
export const ANOTHERS_HASH = reviewHashSchema.parse("0123456789ab");
export const NO_HASH = cliWordSchema.parse("0".repeat(64));

/** The first run, then the hash it printed. */
export const reviewed = async (fake: Fake): Promise<ReviewHash> => {
  const done = await migrating(fake, null);
  return hashIn(done.words);
};
