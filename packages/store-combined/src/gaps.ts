import type { FactId, FactTypeName, HeldStore } from "dalbo-facts";
import type { ParityGap } from "dalbo-store-interface";

/** How the stores differ, pure (slice-003a3, Design 11): their lists to the gaps, each named. */

/** A row's fields, as a store gave them. */
type Stored = ParityGap["fact"];

/** One store's facts of a type: Evolu's, every author's database together. */
export interface ListedIn<Row> {
  readonly store: HeldStore;
  /** Who may copy into it a fact it lacks. */
  readonly copiedBy: ParityGap["copiedBy"];
  readonly rows: readonly Row[];
}

/** Every row one store has of an id: one at least. */
type Rows<Row> = readonly [Row, ...(readonly Row[])];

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

/** What one store holds of a type, by id. */
interface HeldIn<Row> extends Pick<ListedIn<Row>, "store" | "copiedBy"> {
  readonly held: ReadonlyMap<FactId, Rows<Row>>;
}

/** A fact, and the first store that holds it, with every row it has there. */
interface FirstHeld<Row> {
  readonly store: HeldStore;
  readonly rows: Rows<Row>;
}

/** A row as it's compared: whose it is, by its id. */
type Compared = Pick<ParityGap, "id" | "author"> & Stored;

/** Each fact any of them holds, by the first that does. */
const firstsOf = <Row>(stores: readonly HeldIn<Row>[]): ReadonlyMap<FactId, FirstHeld<Row>> => {
  const facts = new Map<FactId, FirstHeld<Row>>();
  for (const { store, held } of stores) {
    for (const [id, rows] of held) if (!facts.has(id)) facts.set(id, { store, rows });
  }
  return facts;
};

/** How one store differs from the first that holds a fact: it lacks it, or has it under another's name. */
const gapOf = <Row extends Compared>(
  type: FactTypeName,
  first: FirstHeld<Row>,
  { store, copiedBy, held }: HeldIn<Row>,
): readonly ParityGap[] => {
  const [fact] = first.rows;
  const { id, author } = fact;
  const theirs = held.get(id);
  if (theirs === undefined) {
    return [{ type, id, author, fact, missingFrom: store, copiedBy }];
  }
  if (theirs.some((row) => first.rows.some((had) => had.author === row.author))) return [];
  const heldAs: Required<ParityGap>["heldAs"] = [
    { store: first.store, author },
    { store, author: theirs[0].author },
  ];
  return [{ type, id, author, fact, missingFrom: "neither", copiedBy: "anybody", heldAs }];
};

/**
 * The gaps among two or three stores' facts of a type, each naming its store (slice-003a3, Design
 * 5): a fact one holds and another doesn't, by id; and one two hold under different authors
 * (cl-rp1's finding 8 on slice-002a; devalbo: "let's compare for now, but be aware that
 * verification with ID would be nice to have"), `neither`. A fact two authors wrote is kept once in
 * SQLite and in each of their Evolu databases, so two stores agree when they share an author.
 */
export const gapsIn = <Row extends Compared>(
  type: FactTypeName,
  lists: readonly ListedIn<Row>[],
): readonly ParityGap[] => {
  const stores = lists.map(({ rows, ...of }) => ({ ...of, held: byId(rows) }));
  return [...firstsOf(stores).values()].flatMap((first) =>
    stores.flatMap((each) => gapOf(type, first, each)),
  );
};

/** Every row that any of them has, once each: all of the first's, and what it lacks as the next that has it does. */
export const everyRowIn = <Row extends { readonly id: FactId }>(
  lists: readonly (readonly Row[])[],
): readonly Row[] => {
  const had = new Set<FactId>();
  return lists.flatMap((rows) => {
    const more = rows.filter(({ id }) => !had.has(id));
    for (const { id } of more) had.add(id);
    return more;
  });
};
