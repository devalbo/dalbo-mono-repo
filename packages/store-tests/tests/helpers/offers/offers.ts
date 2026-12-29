import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { sharedStoreSchema, type SharedStore } from "dalbo-facts/shared-test";
import { STORE_GUARANTEES } from "dalbo-store-interface/shared-test";
import { parseGherkin } from "quickpickle";
import { kindOf, type StepWord } from "#tests/helpers/owed/words.ts";

/** What each store offers, and whether the features ask it of each that does (slice-062d, Design 4). */

type Offers = Readonly<Record<SharedStore, readonly StepWord[]>>;

/** Whatever a command may ask of any store, one by itself or several together. */
const ANY = [
  "as-it-was-written",
  "written-once",
  "same-id",
  "kept-as-given",
  "one-each",
  "one-moment",
];
/** The same, of those on disk. */
const ANY_ON_DISK = [
  "kept-for-later",
  "others-seen",
  "one-writer-at-a-time",
  "waits-then-says",
  "trouble-names-the-store",
];
const REFUSED = "refused-changes-nothing";
const ALONE = [...ANY, REFUSED, "every-fact-once"];
const ALONE_ON_DISK = [
  ...ALONE,
  ...ANY_ON_DISK,
  "kept-whole",
  "made-once",
  "made-after-a-stop",
  "looking-makes-nothing",
  "brought-up-keeps-all",
  "old-rows-as-they-were",
  "rewritten-whole",
];
/** SQLite with the JSON store refuses nothing once the other has written: which is why it hasn't `REFUSED`. */
const TOGETHER = [...ANY, ...ANY_ON_DISK, "together-or-told"];

export const OFFERS: Offers = {
  memory: ALONE,
  sqlite: [...ALONE_ON_DISK, "copied-whole", "knows-its-version", "held-open"],
  evolu: [...ALONE_ON_DISK, "copied-whole"],
  "jsonl-fs": [...ALONE_ON_DISK, "taken-back", "pages-follow"],
  "sqlite and evolu": [...TOGETHER, REFUSED],
  "sqlite and jsonl-fs": TOGETHER,
  "evolu and jsonl-fs": [...TOGETHER, REFUSED],
  "all three": [...TOGETHER, REFUSED],
};

/** One outline: its feature, the guarantee it tries, and the stores its rows are on. */
export interface Outline {
  readonly feature: StepWord;
  readonly guarantee: StepWord;
  readonly on: ReadonlySet<SharedStore>;
}

const FEATURES = join(import.meta.dirname, "..", "..", "features");
const TAG = "@guarantee:store/";
/** What the features of several stores together begin with. */
const SETS = "stores-together";

interface Cells {
  readonly cells: readonly { readonly value: StepWord }[];
}
interface Tables {
  readonly examples: readonly {
    readonly tableHeader?: Cells | undefined;
    readonly tableBody: readonly Cells[];
  }[];
}
/** A row's store: by `kept in` where there's one, since its name then says more than which it is. */
const storesOf = ({ examples }: Tables): ReadonlySet<SharedStore> =>
  new Set(
    examples.flatMap(({ tableHeader, tableBody }) => {
      const names = tableHeader?.cells.map(({ value }) => value) ?? [];
      const at = names.includes("kept in") ? names.indexOf("kept in") : names.indexOf("store");
      return tableBody.map(({ cells }) => kindOf(cells[at]?.value ?? ""));
    }),
  );

export const OUTLINES: readonly Outline[] = readdirSync(FEATURES).flatMap((feature) => {
  const read = parseGherkin(readFileSync(join(FEATURES, feature), "utf8"), false);
  return (read.feature?.children ?? []).flatMap(({ scenario }) => {
    if (scenario === undefined) return [];
    const tag = scenario.tags.find(({ name }) => name.startsWith(TAG));
    return [{ feature, guarantee: tag?.name.slice(TAG.length) ?? "", on: storesOf(scenario) }];
  });
});

const isSet = (store: SharedStore) => store.includes(" ");

/** Each place where an outline's rows aren't the stores that offer its guarantee, in words; none where they are. */
export const amissIn = (outlines: readonly Outline[], offers: Offers): readonly StepWord[] => {
  const stores = sharedStoreSchema.options;
  const offering = (guarantee: StepWord) =>
    stores.filter((store) => offers[store].includes(guarantee));
  const inRows = outlines.flatMap(({ feature, guarantee, on }) => {
    const here = offering(guarantee).filter((store) => isSet(store) === feature.startsWith(SETS));
    return [
      ...here
        .filter((store) => !on.has(store))
        .map((store) => `${feature}, ${guarantee}: no row for ${store}, which offers it`),
      ...[...on]
        .filter((store) => !here.includes(store))
        .map((store) => `${feature}, ${guarantee}: a row for ${store}, which doesn't offer it`),
    ];
  });
  const untried = stores.flatMap((store) =>
    offers[store]
      .filter(
        (guarantee) =>
          !outlines.some(
            (one) => one.guarantee === guarantee && one.feature.startsWith(SETS) === isSet(store),
          ),
      )
      .map((guarantee) => `${store} offers ${guarantee}, and no outline tries it`),
  );
  const listed = new Set([...STORE_GUARANTEES.keys()].map((name) => name.slice("store/".length)));
  const named = new Set(stores.flatMap((store) => offers[store]));
  return [
    ...inRows,
    ...untried,
    ...[...listed].filter((name) => !named.has(name)).map((name) => `${name}: no store offers it`),
    ...[...named].filter((name) => !listed.has(name)).map((name) => `${name}: not in the list`),
  ];
};
