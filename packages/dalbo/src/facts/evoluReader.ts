import { appIn } from "./evolu/app.ts";
import { type EvoluSchema, type EvoluStoreOptions, listerOver } from "./evoluStore.ts";
import type { DalboFacts, FactSchemas, FactType, StoredOf } from "./schema.ts";
import type { FactStore } from "./store.ts";

export { type EvoluFile, evoluAuthorsIn, evoluFileOf, evoluFileSchema } from "./evolu/files.ts";

/**
 * Another author's Evolu database, opened to read it (slice-002a2, Design 1): no relay, no sync,
 * and no write, so nothing goes into a file its own author may be writing (a sync would; tried
 * 2026-12-07, in 002a2's story). Opened through Evolu as that author, with their secret from the
 * store's folder, as Evolu encrypts each author's file with their own key.
 */
/** What a reader says of a write or a keep: it refuses both, keeping none. */
const neverWritten = (author: string): Error =>
  new Error(`${author}'s Evolu database is open to read: it's never written`);

export const openEvoluReader = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: Pick<EvoluStoreOptions, "folder" | "author">,
): Promise<FactStore<S>> => {
  const { evolu, group, end } = await appIn(schema.tables, options.folder, options.author);
  return {
    // It refuses every write, keeping none.
    batches: "all-or-none",
    write: () => Promise.reject(neverWritten(options.author)),
    keep: () => Promise.reject(neverWritten(options.author)),
    list: listerOver(schema, evolu, group),
    exclusive: (body) => body(),
    close: end,
  };
};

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
 * slice-003a2d): a list is what they hold together, synced or not. What Evolu's open gives, alone or
 * in parity, so no other store, and no command, knows Evolu keeps a database an author (slice-030,
 * Design 2 as amended; devalbo: "we shouldn't bleed concepts across stores"). It writes, holds and closes as `own` does,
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
