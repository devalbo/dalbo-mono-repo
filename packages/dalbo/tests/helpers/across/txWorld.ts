import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";

/**
 * `sliks tx`'s world (slice-012d, part 3): a store, a JSON store's or none, cl-vk7 running, and
 * the rows each send leaves, by kind, for its tests to read.
 */

export const ROOT = "/records/docs/dalbo/system-of-record";

/**
 * A fake set up with `store`: SQLite alone, or the trio, its JSON store at `ROOT`; cl-vk7 running,
 * the session started as `clanker` (`DALBO_CLANKER`), unset when left out.
 */
export const txWorld = async (
  store: "sqlite" | "trio" = "sqlite",
  clanker?: string,
): Promise<Fake> => {
  const fake = fakeContext({
    files: workspaceFiles(),
    author: "cl-vk7",
    seen: NOTHING,
    ...(clanker === undefined ? {} : { clanker }),
  });
  await cli(fake, "init", "--store", store, ...(store === "trio" ? ["--root", ROOT] : []));
  return fake;
};

/** `sliks tx` run with these words, as cl-vk7 unless `--author` is among them. */
export const tx = (fake: Fake, ...words: readonly string[]) => cli(fake, "sliks", "tx", ...words);

/** `sliks rx` run with these words, as cl-vk7 unless `--author` is among them. */
export const rx = (fake: Fake, ...words: readonly string[]) => cli(fake, "sliks", "rx", ...words);

/** Each row of `kind` SQLite holds, its fields, oldest first: the trio's too. */
export const rowsOf = (fake: Fake, kind: string): readonly Record<string, unknown>[] => {
  return [...fake.rows.sqlite.values()]
    .filter(({ fact }) => fact.type === kind)
    .map(({ fact }) => ({ ...fact }));
};

/** How many rows a store holds: what a refusal leaves as it was. */
export const countOf = (fake: Fake): number => fake.rows.sqlite.size;
