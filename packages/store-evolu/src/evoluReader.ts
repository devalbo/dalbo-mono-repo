import { appIn } from "#src/node/app.ts";
import { type EvoluDatabase, lookOver, openedAs } from "./evoluLook.ts";
import type { EvoluSchema } from "./evoluStore.ts";
import type { FactSchemas, Agent, FactId, AskedById, Look, StoredHead } from "dalbo-facts";
import { EVOLU_SAYS } from "#src/faults/says.ts";
import type { Whose } from "#src/faults/thrownFrom.ts";
import type { OtherAuthors } from "./given.ts";

/**
 * Another author's Evolu database, opened to read it (slice-002a2, Design 1): no relay, no sync,
 * and no write, so nothing goes into a file its own author may be writing (a sync would; tried
 * 2026-12-07, in 002a2's story). Opened through Evolu as that author, with their secret from the
 * store's folder, as Evolu encrypts each author's file with their own key.
 */
/** What a reader says of a write or a keep: it refuses both, keeping none. */
const neverWritten = (author: Agent): Error =>
  new Error(`${author}'s Evolu database is open to read: it's never written`);

const readerFor = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: Whose,
): Promise<EvoluDatabase<S>> => {
  const app = await appIn(schema.tables, options.folder, options.author);
  return {
    // It refuses every write, keeping none.
    batches: "all-or-none",
    ...EVOLU_SAYS,
    neverTakes: () => neverWritten(options.author),
    write: () => Promise.reject(neverWritten(options.author)),
    keep: () => Promise.reject(neverWritten(options.author)),
    ...lookOver(schema, app.evolu, app.group),
    exclusive: (body) => body(),
    [Symbol.asyncDispose]: () => app[Symbol.asyncDispose](),
  };
};

export const openEvoluReader = <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: Whose,
): Promise<EvoluDatabase<S>> => openedAs(() => readerFor(schema, options), options);

/** Two authors compared by their characters' codes, as no locale changes; none last. */
const byAuthor = (
  { author: one }: Pick<StoredHead, "author">,
  { author: other }: Pick<StoredHead, "author">,
) => {
  if (one === other) return 0;
  if (one === null) return 1;
  if (other === null) return -1;
  return one > other ? 1 : -1;
};

/**
 * Every row of `stores` once, by its id: what every author's Evolu databases hold together. The
 * same words by two authors are two rows, the author in each id (slice-003a2a, Design 3); one id
 * held twice, as rows kept with their ids can be, is kept under an author before none, then under
 * the author first by their characters' codes, so whoever reads, it's the same row.
 */
export const together = <R extends StoredHead>(lists: readonly (readonly R[])[]): readonly R[] => {
  const byId = new Map<FactId, R>();
  for (const row of lists.flat().toSorted(byAuthor)) {
    if (!byId.has(row.id)) byId.set(row.id, row);
  }
  return [...byId.values()];
};

/** Ends once `opening` has, however it ended: `failed` called where it failed. */
const triedToOpen = async <S extends FactSchemas<S>>(
  opening: ReturnType<OtherAuthors<S>["opened"]>,
  failed: () => void,
): Promise<void> => {
  try {
    await opening;
  } catch {
    failed();
  }
};

/**
 * The other authors' databases, each opened once, when a list first finds it, and kept till the store
 * closes: one after another. One that fails to open isn't kept, so the next list tries it again (slice-033, case 15).
 */
const openedOnce = <S extends FactSchemas<S>>(others: OtherAuthors<S>) => {
  const opened = new AsyncDisposableStack();
  const kept = new Map<Agent, ReturnType<OtherAuthors<S>["opened"]>>();
  const turn = { last: Promise.resolve() };
  const opening = (author: Agent): ReturnType<OtherAuthors<S>["opened"]> => {
    const already = kept.get(author);
    if (already !== undefined) return already;
    const store = turn.last.then(async () => {
      const theirs = await others.opened(author);
      return opened.use(theirs);
    });
    kept.set(author, store);
    turn.last = triedToOpen<S>(store, () => {
      kept.delete(author);
    });
    return store;
  };
  return {
    now: async () => {
      const authors = await others.now();
      return Promise.all(authors.map((author) => opening(author)));
    },
    [Symbol.asyncDispose]: async () => {
      await turn.last;
      await opened.disposeAsync();
    },
  };
};

/** What each author's database there is now gives, put together. */
const lookingAtEach = <S extends FactSchemas<S>>(
  own: EvoluDatabase<S>,
  others: () => Promise<readonly Look<S>[]>,
): Look<S> & AskedById<S> => {
  const eachOf = async <R>(asked: (store: Look<S>) => Promise<R>): Promise<readonly R[]> => {
    const theirs = await others();
    return Promise.all([own, ...theirs].map((store) => asked(store)));
  };
  return {
    list: async (type) => {
      const lists = await eachOf((store) => store.list(type));
      return together(lists);
    },
    idsOf: async (kind) => {
      const ids = await eachOf((store) => store.idsOf(kind));
      return new Set(ids.flatMap((each) => [...each]));
    },
    rowsOf: async (kind, ids) => {
      const lists = await eachOf((store) => store.rowsOf(kind, ids));
      return together(lists);
    },
    everyRowOf: async (kind, ids) => {
      const lists = await eachOf((store) => store.rowsOf(kind, ids));
      return lists.flat();
    },
  };
};

/**
 * The runner's own Evolu store, read with every other author's database (cl-rv1's finding 1 on
 * slice-003a2d): a list is what they hold together, synced or not. What Evolu's open gives, alone or
 * in parity, so no other store, and no command, knows Evolu keeps a database an author (slice-030,
 * Design 2 as amended; devalbo: "we shouldn't bleed concepts across stores"). Each list looks for the
 * authors there then, so one who first writes while the store is open is read too (slice-033, Design
 * 4). It writes, holds and closes as `own` does, closing the others first, the reverse of opening.
 */
export const everyEvoluStore = <S extends FactSchemas<S>>(
  own: EvoluDatabase<S>,
  others: OtherAuthors<S>,
): EvoluDatabase<S> => {
  const theirs = openedOnce(others);
  return {
    batches: own.batches,
    writesTo: own.writesTo,
    writeFailed: own.writeFailed,
    neverTakes: own.neverTakes,
    write: (facts) => own.write(facts),
    keep: (rows) => own.keep(rows),
    ...lookingAtEach(own, theirs.now),
    exclusive: (body) => own.exclusive(body),
    [Symbol.asyncDispose]: async () => {
      await using closing = new AsyncDisposableStack();
      closing.use(own);
      closing.use(theirs);
    },
  };
};
