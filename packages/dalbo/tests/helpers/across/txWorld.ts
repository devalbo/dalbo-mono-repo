import type { DalboFacts } from "dalbo-facts";
import type { Row } from "dalbo-facts/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import {
  type Fake,
  fakeContext,
  type FakeOptions,
  workspaceFiles,
} from "#tests/helpers/fakeContext.ts";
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
  store: "sqlite" | "trio",
  clanker?: FakeOptions["clanker"],
): Promise<Fake> => {
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen: NOTHING,
    ...(clanker === undefined ? {} : { clanker }),
  });
  await cli(fake, "init", "--store", store, ...(store === "trio" ? ["--root", ROOT] : []));
  return fake;
};

type Words = Readonly<Parameters<typeof cli>> extends readonly [Fake, ...infer Rest] ? Rest : never;
/** `sliks tx` run with these words, as cl-vk7 unless `--author` is among them. */
export const tx = (fake: Fake, ...words: Words) => cli(fake, "sliks", "tx", ...words);

/** `sliks rx` run with these words, as cl-vk7 unless `--author` is among them. */
export const rx = (fake: Fake, ...words: Words) => cli(fake, "sliks", "rx", ...words);

type Kept = Row<DalboFacts>["fact"];
type KeptOf<Kind extends Kept["type"]> = Extract<Kept, { readonly type: Kind }>;
/** Each row of `kind` SQLite holds, its fields, oldest first: the trio's too. */
export const rowsOf = <Kind extends Kept["type"]>(
  fake: Fake,
  kind: Kind,
): readonly KeptOf<Kind>[] =>
  [...fake.rows.sqlite.values()]
    .map(({ fact }) => fact)
    .filter((fact): fact is KeptOf<Kind> => fact.type === kind)
    .map((fact) => ({ ...fact }));

/** How many rows a store holds: what a refusal leaves as it was. */
export const countOf = (fake: Fake): Fake["rows"]["sqlite"]["size"] => fake.rows.sqlite.size;
