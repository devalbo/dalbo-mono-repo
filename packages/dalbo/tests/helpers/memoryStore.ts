import type { FactId, FactOf, FactSchemas } from "../../src/facts/schema.ts";
import { parseStored } from "../../src/facts/schema.ts";
import type { Agent } from "../../src/facts/sliceSchema.ts";
import { type FactStore, withIds, writtenOf } from "../../src/facts/store.ts";

/** A fact a memory store holds, and who wrote it. */
export interface Row<S extends FactSchemas<S>> {
  readonly fact: FactOf<S>;
  readonly author: Agent | null;
}

/** Each rows map's lock: the end of the last exclusive body queued on it. */
const locks = new WeakMap<object, Promise<unknown>>();

/** A FactStore in memory, over rows shared by everything opened on the same `rows`. */
export const memoryStore = <S extends FactSchemas<S>>(
  facts: S,
  rows: Map<FactId, Row<S>>,
  author: Agent | null,
): FactStore<S> => ({
  exclusive: (body) => {
    const turn = (locks.get(rows) ?? Promise.resolve()).then(body);
    locks.set(
      rows,
      turn.then(
        () => null,
        () => null,
      ),
    );
    return turn;
  },
  write: (written) => {
    const fresh = [...withIds(written)].filter(([id]) => !rows.has(id));
    for (const [id, fact] of fresh) {
      rows.set(id, { fact, author });
    }
    return Promise.resolve(
      writtenOf(
        written,
        fresh.map(([id]) => id),
      ),
    );
  },
  list: (type) => {
    return Promise.resolve(
      [...rows]
        .filter(([, row]) => row.fact.type === type)
        .map(([id, { fact, author: by }]) => {
          const { type: _type, ...fields } = fact;
          return parseStored(facts[type], { ...fields, id, author: by });
        }),
    );
  },
  close: () => Promise.resolve(),
});
