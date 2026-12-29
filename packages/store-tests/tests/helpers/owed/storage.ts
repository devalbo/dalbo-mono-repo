import { type DalboFacts, FACTS, type FactId, filePathSchema, TEN_SECONDS } from "dalbo-facts";
import type { Agent } from "dalbo-facts";
import { HOLDS, memoryStore } from "dalbo-facts/shared-test";
import type { RealStore, Row, SharedStore } from "dalbo-facts/shared-test";
import type { EveryRow } from "dalbo-store-interface";
import { tempFolder } from "dalbo-vitest-preset";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { everyRowIn, madeIn, openIn } from "#tests/helpers/realStores.ts";
import { type Another, anotherHere, anotherRunning } from "./another.ts";
import { ANOTHER, ME } from "./words.ts";

/** The stores a scenario is on: one in memory, and every kind on disk (slice-062d). */

/** A store of a scenario's, empty as it's made. */
export interface Storage {
  readonly kind: SharedStore;
  /** Opened as a command opens it, closed when the scenario ends. */
  readonly opened: (author: Agent) => Promise<Opened>;
  readonly another: () => Promise<Another>;
  /** Every fact it holds, asked for on nobody's behalf: a store by itself alone can be. */
  readonly everyRow: () => Promise<Pick<EveryRow<DalboFacts>, "list">>;
  /** Each of its stores by itself; the one there is, where there's one. */
  readonly each: () => Promise<readonly Opened[]>;
}

const inMemory = (closing: AsyncDisposableStack): Storage => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const open = (author: Agent) => commanded(memoryStore(FACTS, rows, author));
  const opened = (author: Agent) => Promise.resolve(open(author));
  return {
    kind: "memory",
    opened,
    another: () => {
      const another = anotherHere(open(ANOTHER));
      return Promise.resolve(closing.use(another));
    },
    everyRow: () => Promise.resolve(memoryStore(FACTS, rows, null)),
    each: async () => {
      const only = await opened(ME);
      return [only];
    },
  };
};

const onDisk = async (kind: RealStore, closing: AsyncDisposableStack): Promise<Storage> => {
  const top = filePathSchema.parse(tempFolder("dalbo-owed-"));
  await madeIn(top, kind, ME);
  const openedAs = async (store: RealStore, author: Agent) => {
    const opened = await openIn(top, store)(author, TEN_SECONDS);
    return commanded(closing.use(opened));
  };
  return {
    kind,
    opened: (author) => openedAs(kind, author),
    another: async () => {
      const running = await anotherRunning(top, kind, ANOTHER);
      return closing.use(running);
    },
    everyRow: async () => {
      const [only, ...more] = HOLDS[kind];
      if (only === undefined || more.length > 0)
        throw new Error("only one store is asked for all it holds");
      const every = await everyRowIn(top, only);
      return closing.use(every);
    },
    each: () => Promise.all(HOLDS[kind].map((one) => openedAs(one, ME))),
  };
};

/** A store of that kind, empty; whatever's opened of it is `closing`'s to close. */
export const storageOf = (kind: SharedStore, closing: AsyncDisposableStack): Promise<Storage> =>
  kind === "memory" ? Promise.resolve(inMemory(closing)) : onDisk(kind, closing);
