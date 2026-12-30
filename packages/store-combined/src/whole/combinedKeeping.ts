import {
  type Agent,
  type FactSchemas,
  type FactStore,
  type FactTypeName,
  factTypeNameSchema,
  type HeldStore,
} from "dalbo-facts";
import {
  type EveryRow,
  type KindsAsWritten,
  type ParityGap,
  type RowAsWritten,
  type StoreKeeping,
  storeNamed,
  type StoreParityError,
} from "dalbo-store-interface";
import { everyRowIn, gapsIn, type ListedIn } from "#src/gaps.ts";
import { refuseGaps } from "#src/looks.ts";

/** The stores of a folder looked after as one: a `StoreKeeping` like any other, given each store's own (slice-062h, Design 1). */

/** One of them, and all that's asked of it but to open it, which is asked of them all. */
export interface KeptApart<S extends FactSchemas<S>> extends Pick<ParityGap, "copiedBy"> {
  /** To be named in a refusal, and never decided by. */
  readonly store: HeldStore;
  readonly keeping: Omit<StoreKeeping<S, FactStore<S>, Agent>, "opened">;
}

type Listed = ListedIn<RowAsWritten>;

/** Refused where two of them have a fact under two authors: no order of the stores says whose it is. A row that one lacks isn't. */
const refusingTwoAuthors = <Row extends Parameters<typeof gapsIn>[1][number]["rows"][number]>(
  kinds: readonly FactTypeName[],
  listsOf: (kind: FactTypeName) => readonly ListedIn<Row>[],
  compared: StoreParityError["compared"],
): Promise<void> => {
  const gaps = kinds.flatMap((kind) => gapsIn(kind, listsOf(kind)));
  // No note of a stopped write says whose a row is, so none is asked.
  const unexplained = gaps.filter(({ missingFrom }) => missingFrom === "neither");
  return refuseGaps({ unexplained, unreadable: [] }, compared);
};

/** The rows of one kind as they're compared: whose each is, with its fields. */
const ofKind = ({ rows, ...of }: Listed, kind: FactTypeName) => ({
  ...of,
  rows: rows.flatMap(({ type, id, author, fields }) =>
    type === kind ? [{ ...fields, id, author }] : [],
  ),
});

/** Every row, once, however many of them have it. */
const rowsOnce = async <S extends FactSchemas<S>>(
  stores: readonly KeptApart<S>[],
  tables: KindsAsWritten,
): Promise<readonly RowAsWritten[]> => {
  const lists = await Promise.all(
    stores.map(({ store, copiedBy, keeping }) =>
      keeping.rowsAsWritten(tables).then((written) => ({ store, copiedBy, rows: written })),
    ),
  );
  const rows = lists.map((each) => each.rows);
  const kinds = new Set(rows.flat().map(({ type }) => factTypeNameSchema.parse(type)));
  await refusingTwoAuthors(
    [...kinds],
    (kind) => lists.map((each) => ofKind(each, kind)),
    lists.map(({ store }) => storeNamed(store)),
  );
  return everyRowIn(rows);
};

/** Each of them opened to be read, and closed together. */
const everyRowOf = async <S extends FactSchemas<S>>(
  stores: readonly KeptApart<S>[],
): Promise<EveryRow<S>> => {
  // One that fails to open closes those opened before it.
  await using opening = new AsyncDisposableStack();
  const opened = new Set<Omit<Listed, "rows"> & Pick<EveryRow<S>, "list">>();
  for (const { store, copiedBy, keeping } of stores) {
    const every = await keeping.everyRow();
    opened.add({ store, copiedBy, list: opening.use(every).list });
  }
  const open = opening.move();
  return {
    list: async (kind) => {
      const lists = await Promise.all(
        [...opened].map(({ list, ...of }) => list(kind).then((rows) => ({ ...of, rows }))),
      );
      await refusingTwoAuthors(
        [factTypeNameSchema.parse(kind)],
        () => lists,
        lists.map(({ store }) => storeNamed(store)),
      );
      return everyRowIn(lists.map(({ rows }) => rows));
    },
    [Symbol.asyncDispose]: () => open.disposeAsync(),
  };
};

/** `asked` of each in turn, and whose were opened, each said once. */
const inTurn = async <S extends FactSchemas<S>>(
  stores: readonly KeptApart<S>[],
  asked: (keeping: KeptApart<S>["keeping"]) => Promise<readonly Agent[]>,
): Promise<readonly Agent[]> => {
  const whose = new Set<Agent>();
  for (const { keeping } of stores) {
    const theirs = await asked(keeping);
    for (const author of theirs) whose.add(author);
  }
  return [...whose];
};

/** First those that may refuse a row for its author's having nothing here: refused by them, no other has changed. */
const refusingFirst = <S extends FactSchemas<S>>(
  stores: readonly KeptApart<S>[],
): readonly KeptApart<S>[] => [
  ...stores.filter(({ copiedBy }) => copiedBy === "its-author"),
  ...stores.filter(({ copiedBy }) => copiedBy === "anybody"),
];

/** The stores as one, in the order they're given, `opened` putting them together as they're read and written. */
export const combinedKeeping = <
  S extends FactSchemas<S>,
  Opens extends FactStore<S>,
  For extends Agent | null,
>(
  stores: readonly KeptApart<S>[],
  opened: StoreKeeping<S, Opens, For>["opened"],
): StoreKeeping<S, Opens, For> => ({
  isThere: () => stores.every(({ keeping }) => keeping.isThere()),
  madeFor: async (author) => {
    for (const { keeping } of stores) await keeping.madeFor(author);
  },
  broughtUp: () => inTurn(stores, (keeping) => keeping.broughtUp()),
  rowsAsWritten: (tables) => rowsOnce(stores, tables),
  rewritten: (rewriting) =>
    inTurn(refusingFirst(stores), (keeping) => keeping.rewritten(rewriting)),
  everyRow: () => everyRowOf(stores),
  opened,
});
