import {
  type Agent,
  type DalboFacts,
  FACT_TYPES,
  type FactId,
  type FactOf,
  FACTS,
  type FactStore,
  type FactTypeName,
  factOfSchema,
  factTypeNameSchema,
  type HeldStore,
  type StoredOf,
} from "dalbo-facts";

/** What a store holds, as `facts copy` compares it, and what it copied or left. */

/** Any of dalbo's facts, by its type: a stored row's fields made a fact again, to copy it. */
export const ANY_FACT = factOfSchema(FACTS);

/** A fact as one store or another holds it: its type, its row, and the fact again. */
export interface Held {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: FactOf<DalboFacts>;
}

/** A store's rows of every type, each as held. */
export const heldIn = async (store: FactStore<DalboFacts>): Promise<readonly Held[]> => {
  const rows = await Promise.all(
    FACT_TYPES.map(async (type) => {
      const list = await store.list(type);
      return list.map((row: StoredOf<DalboFacts, typeof type>) => {
        const { id, author, ...fields } = row;
        return {
          type: factTypeNameSchema.parse(type),
          id,
          author,
          fact: ANY_FACT.parse({ type, ...fields }),
        };
      });
    }),
  );
  return rows.flat();
};

/** A fact copied: where to. */
export interface Copied {
  readonly held: Held;
  readonly to: HeldStore;
}

/** A fact left: where it's missing, and so what it needs. */
export interface Left extends Held {
  readonly missingFrom: HeldStore;
}
