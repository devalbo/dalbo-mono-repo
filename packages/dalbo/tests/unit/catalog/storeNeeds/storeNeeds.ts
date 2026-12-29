import { type ShownWords, shownWords } from "dalbo-brands";
import type { Guarantees, TaggedInFile } from "dalbo-vitest-preset";
import type { Catalog, CatalogCommand } from "#src/catalog/schema.ts";

/**
 * slice-062d, Design 7: that a command opens a store is said in the catalog's `reads` and `writes`, and it's by those that the stores' guarantees
 * say who needs them. So the catalog is held to something else than itself: to how each command's scenarios are set up.
 */

/** The catalog's lines that say a store is opened, and those with the word in them that don't. A new one is put in one of the two. */
const A_STORE: ReadonlySet<ShownWords> = new Set(
  ["the repo's stores", "the repo's JSON store"].map((line) => shownWords(line)),
);
const NO_STORE: ReadonlySet<ShownWords> = new Set(
  ["the JSON store's pages", "the asks' files, under the JSON store's root"].map((line) =>
    shownWords(line),
  ),
);

/**
 * Set up with stores, and opening none: `config` for its setting of the JSON store, `view questions` for the files under that store's root,
 * and `view`, which lists the views, for its feature being `view roadmap`'s too.
 */
const OPENS_NONE: ReadonlySet<ShownWords> = new Set(
  ["config", "view", "view-questions"].map((name) => shownWords(name)),
);

/** A command as it's tagged: `sliks tx` is `sliks-tx`. */
const tagOf = ({ group, word }: CatalogCommand): ShownWords =>
  shownWords(group === undefined ? word : `${group}-${word}`);
const linesOf = ({ reads, writes }: CatalogCommand): readonly ShownWords[] =>
  [...reads, ...writes].map((line) => shownWords(line));

const SETUP = "store-setup:";
/** `any` is what one with no tag has: it says nothing of the command. */
const SAYS_NOTHING: ReadonlySet<ShownWords> = new Set(
  ["store-setup:none", "store-setup:any"].map((tag) => shownWords(tag)),
);
/** The commands with a scenario that's set up with stores of its choosing. */
const setUpWithStores = (features: readonly TaggedInFile[]): ReadonlySet<ShownWords> =>
  new Set(
    features
      .flatMap((read) => (read.is === "read" ? [read.tagged] : []))
      .flatMap((tagged) =>
        tagged
          .filter(({ on }) => on === "scenario")
          .map(({ line, under }) =>
            tagged
              .filter((one) => one.line === line || under.includes(one.line))
              .flatMap(({ tags }) => tags.map(({ tag }) => tag)),
          ),
      )
      .filter((tags) =>
        tags.some((tag) => tag.startsWith(SETUP) && !SAYS_NOTHING.has(shownWords(tag))),
      )
      .flatMap((tags) => tags.filter((tag) => tag.startsWith("command:")))
      .map((tag) => shownWords(tag.slice("command:".length))),
  );

const ofCommand = (
  command: CatalogCommand,
  setUp: ReadonlySet<ShownWords>,
): readonly ShownWords[] => {
  const tag = tagOf(command);
  const lines = linesOf(command);
  const unplaced = lines
    .filter((line) => /store/iu.test(line) && !A_STORE.has(line) && !NO_STORE.has(line))
    .map((line) => shownWords(`${tag}: "${line}" isn't said to be a store, or not one`));
  const opens = lines.some((line) => A_STORE.has(line));
  const wanted = setUp.has(tag) && !OPENS_NONE.has(tag);
  if (opens === wanted) return unplaced;
  const wrong = opens
    ? `${tag}: the catalog says it opens a store, and no scenario of it has a store-setup:`
    : `${tag}: a scenario of it has a store-setup:, and the catalog says it opens no store`;
  return [...unplaced, shownWords(wrong)];
};

/** Every place where the catalog, the scenarios and the guarantees don't agree on who needs a store, none where they do. */
export const storeNeedFaults = (
  catalog: Catalog,
  features: readonly TaggedInFile[],
  guarantees: Guarantees,
): readonly ShownWords[] => {
  const setUp = setUpWithStores(features);
  const known = new Set([
    ...["every-read", "every-write"].map((name) => shownWords(name)),
    ...catalog.commands.map((command) => tagOf(command)),
  ]);
  const nobody = [...guarantees].flatMap(([name, { neededBy }]) =>
    neededBy
      .filter((who) => !known.has(shownWords(who)))
      .map((who) => shownWords(`${name}: needed by ${who}, which is no command`)),
  );
  return [...catalog.commands.flatMap((command) => ofCommand(command, setUp)), ...nobody];
};
