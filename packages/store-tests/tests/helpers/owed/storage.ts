import { type ShownWords, shownWords } from "dalbo-brands";
import { type DalboFacts, FACTS, type FactId, filePathSchema, TEN_SECONDS } from "dalbo-facts";
import type { Agent, FilePath, HeldStore, LockWait } from "dalbo-facts";
import { HOLDS, memoryStore } from "dalbo-facts/shared-test";
import type { RealStore, Row, SharedStore } from "dalbo-facts/shared-test";
import type { EveryRow } from "dalbo-store-interface";
import { tempFolder } from "dalbo-vitest-preset";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { everyRowIn, madeIn, openSaying } from "#tests/helpers/realStores.ts";
import { type Another, anotherHere, anotherRunning } from "#tests/helpers/owed/running/another.ts";
import { ANOTHER, ME } from "./words.ts";

/** The stores a scenario is on: one in memory, and every kind on disk (slice-062d). */

/** A store of a scenario's, empty as it's made. */
export interface Storage {
  readonly kind: SharedStore;
  /** Opened as a command opens it, closed when the scenario ends. */
  readonly opened: (author: Agent, lockWait: LockWait) => Promise<Opened>;
  readonly another: () => Promise<Another>;
  /** Every fact it holds, asked for on nobody's behalf: a store by itself alone can be. */
  readonly everyRow: () => Promise<Pick<EveryRow<DalboFacts>, "list">>;
  /** Each of its stores by itself; the one there is, where there's one. */
  readonly each: () => Promise<readonly Opened[]>;
}

/** One on disk. */
export interface OnDisk extends Storage {
  readonly kind: RealStore;
  readonly top: FilePath;
  /** Everything it has said to whoever had it open here, in order. */
  readonly said: () => readonly ShownWords[];
  /** What it's kept in: one store, or those it's made of. */
  readonly holds: readonly HeldStore[];
  /** One of its stores by itself, opened as me. */
  readonly alone: (store: HeldStore) => Promise<Opened>;
  /** Made as `init` makes it, as me. */
  readonly makes: () => Promise<void>;
  /** Another dalbo that hasn't made or opened it, and does both once it's told to do something. */
  readonly maker: () => Promise<Another>;
  /** Another that writes the old rows of the store again, once it's told to. */
  readonly rewriter: () => Promise<Another>;
  /** Another dalbo on one of its stores alone. */
  readonly anotherOn: (store: HeldStore) => Promise<Another>;
}

/** The one store it's kept in: thrown where it's more. */
export const onlyOf = ({ holds }: Pick<OnDisk, "holds">): HeldStore => {
  const [only, ...more] = holds;
  if (only === undefined || more.length > 0) throw new Error("it isn't one store alone");
  return only;
};

const inMemory = (closing: AsyncDisposableStack): Storage => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const open = (author: Agent) => commanded(memoryStore({ facts: FACTS, rows }, author, {}));
  const opened = (author: Agent) => Promise.resolve(open(author));
  return {
    kind: "memory",
    opened,
    another: () => {
      const another = anotherHere(open(ANOTHER));
      return Promise.resolve(closing.use(another));
    },
    everyRow: () => Promise.resolve(memoryStore({ facts: FACTS, rows }, null, {})),
    each: async () => {
      const only = await opened(ME);
      return [only];
    },
  };
};

/** A store of that kind in a folder of its own, not made yet. */
export const onDisk = (kind: RealStore, closing: AsyncDisposableStack): OnDisk => {
  const top = filePathSchema.parse(tempFolder("dalbo-owed-"));
  const said = new Set<{ readonly words: ShownWords }>();
  const says: Parameters<typeof openSaying>[2] = (words) => {
    said.add({ words: shownWords(JSON.stringify(words)) });
  };
  const openedAs = async (store: RealStore, author: Agent, lockWait: LockWait) => {
    const opened = await openSaying(top, store, says)(author, lockWait);
    // Closed once, by a step or when the scenario ends.
    const own = closing.use(new AsyncDisposableStack());
    own.use(opened);
    return { ...commanded(opened), [Symbol.asyncDispose]: () => own.disposeAsync() };
  };
  const running = async (has: "opened" | "making" | "rewriting", store: RealStore) => {
    const another = await anotherRunning(has, top, store, ANOTHER);
    return closing.use(another);
  };
  return {
    kind,
    top,
    said: () => [...said].map(({ words }) => words),
    holds: HOLDS[kind],
    alone: (store) => openedAs(store, ME, TEN_SECONDS),
    makes: () => madeIn(top, kind, ME),
    opened: (author, lockWait) => openedAs(kind, author, lockWait),
    another: () => running("opened", kind),
    maker: () => running("making", kind),
    rewriter: () => running("rewriting", kind),
    anotherOn: (store) => running("opened", store),
    everyRow: async () => {
      const every = await everyRowIn(top, onlyOf({ holds: HOLDS[kind] }));
      return closing.use(every);
    },
    each: () => Promise.all(HOLDS[kind].map((one) => openedAs(one, ME, TEN_SECONDS))),
  };
};

/** A store of that kind, empty; whatever's opened of it is `closing`'s to close. */
export const storageOf = async (
  kind: SharedStore,
  closing: AsyncDisposableStack,
): Promise<Storage> => {
  if (kind === "memory") return inMemory(closing);
  const disk = onDisk(kind, closing);
  await disk.makes();
  return disk;
};
