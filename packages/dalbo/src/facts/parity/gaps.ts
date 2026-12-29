import type { Inferred } from "dalbo-brands";
import type { FactId, FactTypeName, Agent, FactSchema, HeldStore } from "dalbo-facts";
import type { copiedBySchema, OwnWrites } from "dalbo-store-interface";

/** How the stores differ, pure (slice-003a3, Design 11): their lists to the gaps, each named. */

/** A fact as one of the stores holds it: which, and under whose name. */
export interface HeldAs {
  readonly store: HeldStore;
  readonly author: Agent | null;
}

/** A row's fields, as a store gave them. */
type Stored = Inferred<FactSchema>;

/**
 * A fact one store holds and another doesn't: its type, id and author, its fields as stored, and
 * where it isn't. One missing from two stores is two gaps.
 */
export interface ParityGap {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: Stored;
  /** Where it's missing; `neither` when two stores hold it under different authors. */
  readonly missingFrom: HeldStore | "neither";
  /** Who can copy it over: an author's own database takes no other's rows (slice-062e). */
  readonly copiedBy: Inferred<typeof copiedBySchema>;
  /** When `neither`: the two stores, each with whose it says the fact is. */
  readonly heldAs?: readonly [HeldAs, HeldAs];
}

/** The stores don't hold the same facts: thrown by a list, every gap named (slice-002a2, Design 1). */
export class StoreParityError extends Error {
  readonly gaps: readonly ParityGap[];
  /** Every store that was compared, in the order they're said. */
  readonly compared: OwnWrites["stores"];

  constructor(gaps: readonly ParityGap[], compared: OwnWrites["stores"]) {
    super(`the stores differ: ${String(gaps.length)} facts held by one and not another`);
    this.name = "StoreParityError";
    this.gaps = gaps;
    this.compared = compared;
  }
}

/** One store's facts of a type: Evolu's, every author's database together. */
export interface ListedIn<Row> {
  readonly store: HeldStore;
  readonly rows: readonly Row[];
}

/** Every row one store has of an id: one at least. */
type Rows<Row> = readonly [Row, ...Row[]];

/** A store's facts by id, each with every row that has it: two authors' Evolu databases may both. */
const byId = <Row extends { readonly id: FactId }>(
  rows: readonly Row[],
): ReadonlyMap<FactId, Rows<Row>> => {
  const held = new Map<FactId, Rows<Row>>();
  for (const row of rows) {
    const before = held.get(row.id);
    held.set(row.id, before === undefined ? [row] : [...before, row]);
  }
  return held;
};

/** Who can copy a fact into a store that lacks it. */
const copiedInto = (store: HeldStore): ParityGap["copiedBy"] =>
  store === "evolu" ? "its-author" : "anybody";

/**
 * The gaps among two or three stores' facts of a type, each naming its store (slice-003a3, Design
 * 5): a fact one holds and another doesn't, by id; and one two hold under different authors
 * (cl-rp1's finding 8 on slice-002a; devalbo: "let's compare for now, but be aware that
 * verification with ID would be nice to have"), `neither`. A fact two authors wrote is kept once in
 * SQLite and in each of their Evolu databases, so two stores agree when they share an author.
 */
export const gapsIn = <Row extends Pick<ParityGap, "id" | "author"> & Stored>(
  type: FactTypeName,
  lists: readonly ListedIn<Row>[],
): readonly ParityGap[] => {
  const stores = lists.map(({ store, rows }) => ({ store, held: byId(rows) }));
  const facts = new Map<FactId, { readonly store: HeldStore; readonly rows: Rows<Row> }>();
  for (const { store, held } of stores) {
    for (const [id, rows] of held) if (!facts.has(id)) facts.set(id, { store, rows });
  }
  return [...facts].flatMap(([id, first]) => {
    const [fact] = first.rows;
    const gap = { type, id, author: fact.author, fact };
    return stores.flatMap(({ store, held }): readonly ParityGap[] => {
      const theirs = held.get(id);
      if (theirs === undefined)
        return [{ ...gap, missingFrom: store, copiedBy: copiedInto(store) }];
      const agreed = theirs.some(({ author }) => first.rows.some((row) => row.author === author));
      const heldAs = [
        { store: first.store, author: fact.author },
        { store, author: theirs[0].author },
      ] as const;
      return agreed ? [] : [{ ...gap, missingFrom: "neither", copiedBy: "anybody", heldAs }];
    });
  });
};
