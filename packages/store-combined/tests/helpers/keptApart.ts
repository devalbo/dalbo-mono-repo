import {
  type Agent,
  type DalboFacts,
  type FactOf,
  factOfSchema,
  type FactStore,
  FACTS,
  type HeldStore,
} from "dalbo-facts";
import { idOf, memoryStore, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { combinedKeeping, type KeptApart } from "dalbo-store-combined";
import type { RowAsWritten, StoreKeeping } from "dalbo-store-interface";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** Stores in memory, each looked after by itself, then as one (slice-062h, Design 1). */

type Keeping = KeptApart<DalboFacts>["keeping"];
export type Had = Readonly<Partial<Record<HeldStore, readonly RowAsWritten[]>>>;
type Step = `${HeldStore} ${"madeFor" | "rewritten" | "closed"}`;

const writtenAs = (fact: FactOf<DalboFacts>): RowAsWritten => {
  const { type, ...fields } = fact;
  return { type, id: idOf(fact, ME), author: ME, fields, at: null };
};
export const FIRST = writtenAs(sliceAddedFact({ sliceName: "first" }));
export const SECOND = writtenAs(sliceAddedFact({ sliceName: "second" }));
/** One of another kind. */
export const STATE_SET = writtenAs(stateSetFact({}));
/** The same row, said to be somebody else's. */
export const sameBy = (row: RowAsWritten, author: Agent): RowAsWritten => ({ ...row, author });

export const fullDisk = (): Promise<never> => Promise.reject(new Error("disk full"));

const ANY_FACT = factOfSchema(FACTS);

/** One in memory has a row under one author alone, so each row has its own. */
const listOf = (rows: readonly RowAsWritten[]): FactStore<DalboFacts>["list"] => {
  const lists = rows.map(
    ({ type, id, author, fields }) =>
      memoryStore(
        {
          facts: FACTS,
          rows: new Map([[id, { author, fact: ANY_FACT.parse({ type, ...fields }) }]]),
        },
        ME,
        {},
      ).list,
  );
  return async (kind) => {
    const each = await Promise.all(lists.map((list) => list(kind)));
    return each.flat();
  };
};

interface Combined {
  readonly keeping: StoreKeeping<DalboFacts, FactStore<DalboFacts>, Agent>;
  /** What was done to them, in turn. */
  readonly steps: () => readonly Step[];
}

/** Those of `had` as one, each with its rows, `changed` in place of what one of them does. */
export const combined = (
  had: Had,
  changed: Readonly<Partial<Record<HeldStore, Partial<Keeping>>>>,
): Combined => {
  const steps = new Set<Step>();
  const keepingOf = (store: HeldStore, rows: readonly RowAsWritten[]): Keeping => {
    const list = listOf(rows);
    return {
      isThere: () => true,
      madeFor: () => {
        steps.add(`${store} madeFor`);
        return Promise.resolve();
      },
      broughtUp: () => Promise.resolve([]),
      rowsAsWritten: () => Promise.resolve(rows),
      rewritten: () => {
        steps.add(`${store} rewritten`);
        return Promise.resolve([]);
      },
      everyRow: () =>
        Promise.resolve({
          list,
          [Symbol.asyncDispose]: () => {
            steps.add(`${store} closed`);
            return Promise.resolve();
          },
        }),
      ...changed[store],
    };
  };
  const stores = TRIO.flatMap((store): readonly KeptApart<DalboFacts>[] => {
    const rows = had[store];
    const copiedBy = store === "evolu" ? "its-author" : "anybody";
    return rows === undefined ? [] : [{ store, copiedBy, keeping: keepingOf(store, rows) }];
  });
  return {
    keeping: combinedKeeping<DalboFacts, FactStore<DalboFacts>, Agent>(stores, fullDisk),
    steps: () => [...steps],
  };
};
