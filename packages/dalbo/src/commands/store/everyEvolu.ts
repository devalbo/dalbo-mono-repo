import type { Facts } from "../../adapters/ports.ts";
import type { DalboFacts, FactType, StoredOf } from "../../facts/schema.ts";
import type { FactStore } from "../../facts/store.ts";

/** Two authors compared by their characters' codes, as no locale changes; none last. */
const byAuthor = (a: { readonly author: string | null }, b: { readonly author: string | null }) =>
  a.author === b.author
    ? 0
    : a.author === null || (b.author !== null && a.author > b.author)
      ? 1
      : -1;

/**
 * Every row of `stores` once, by its id: what every author's Evolu databases hold together. The
 * same words by two authors are two rows, the author in each id (slice-003a2a, Design 3); one id
 * held twice, as rows kept with their ids can be, is kept under an author before none, then under
 * the author first by their characters' codes, so whoever reads, it's the same row.
 */
export const together = <T extends FactType<DalboFacts>>(
  lists: readonly (readonly StoredOf<DalboFacts, T>[])[],
): readonly StoredOf<DalboFacts, T>[] => {
  const byId = new Map<string, StoredOf<DalboFacts, T>>();
  for (const row of lists.flat().toSorted(byAuthor)) {
    if (!byId.has(row.id)) byId.set(row.id, row);
  }
  return [...byId.values()];
};

/**
 * The runner's own Evolu store, read with every other author's database (cl-rv1's finding 1 on
 * slice-003a2d): a list is what they hold together, as the pair's Evolu side is read, so an export of
 * Evolu alone holds every author's rows, synced or not. It writes, holds and closes as `own` does,
 * closing the others first, the reverse of opening.
 */
export const everyEvoluStore = (
  own: FactStore<DalboFacts>,
  others: readonly FactStore<DalboFacts>[],
): FactStore<DalboFacts> => ({
  batches: own.batches,
  write: (facts) => own.write(facts),
  keep: (rows) => own.keep(rows),
  list: async (type) =>
    together(await Promise.all([own, ...others].map((store) => store.list(type)))),
  exclusive: (body) => own.exclusive(body),
  close: async () => {
    for (const store of others.toReversed()) await store.close();
    await own.close();
  },
});

/**
 * `facts` with Evolu alone opened as `everyEvoluStore`: the runner's database on their relay, then
 * every other author's to read only, as `parityOver` opens the pair's. For `facts export`, whose zip
 * is every row the store holds; `slices` on Evolu alone still reads the runner's own.
 */
export const everyEvoluOver = (facts: Facts): Facts => ({
  ...facts,
  open: async (judged, choice) => {
    if (choice.kind !== "evolu") {
      return facts.open(judged, choice);
    }
    const own = await facts.open(judged, choice);
    const others: FactStore<DalboFacts>[] = [];
    for (const other of await facts.authorsIn(judged)) {
      if (other !== choice.author) {
        others.push(await facts.open(judged, { ...choice, kind: "reader", author: other }));
      }
    }
    return everyEvoluStore(own, others);
  },
});
