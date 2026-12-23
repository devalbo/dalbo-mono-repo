import type { OtherAuthors } from "../../../src/facts/evolu/given.ts";
import { type DalboFacts, agentSchema, type FactStore } from "dalbo-facts";

/** Other authors' databases, each given once, named by where it is: `author-0`, `author-1`. */
export const othersOf = (stores: readonly FactStore<DalboFacts>[]): OtherAuthors => {
  const named = new Map(
    stores.map((store, at) => [agentSchema.parse(`author-${String(at)}`), store]),
  );
  return {
    now: () => Promise.resolve([...named.keys()]),
    opened: (author) => {
      const store = named.get(author);
      return store === undefined
        ? Promise.reject(new Error(`no database of ${author}'s`))
        : Promise.resolve({ ...store, [Symbol.asyncDispose]: () => store[Symbol.asyncDispose]() });
    },
  };
};
