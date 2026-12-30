import type {
  Agent,
  FactId,
  FactOf,
  FactSchemas,
  FactStore,
  FactType,
  HeldStore,
} from "dalbo-facts";
import { factTypeNameSchema } from "dalbo-facts";
import type { Filled, HeldRowOf, ParityGap, RowOfA } from "dalbo-store-interface";
import { ANYBODY } from "#src/parts.ts";

/** What each of the stores lacks of what the others have, pure but for the reading of them (slice-002a2, Design 5; slice-062h, Design 2). */

/** A store being filled: its name, who may copy into it, and every row it had. */
export interface Lists extends Pick<ParityGap, "copiedBy"> {
  readonly store: HeldStore;
  readonly rows: readonly HeldRowOf[];
  /** Rows that whoever asks knows it never takes, one over its size: it's neither given them nor said to lack them. */
  readonly neverTakes: ReadonlySet<FactId>;
}

/** A row that says who wrote it. */
interface Signed extends HeldRowOf {
  readonly author: Agent;
}
const isSigned = (held: HeldRowOf): held is Signed => held.author !== null;

/** What one store takes of the others', and what's left. */
export interface Lacking<L extends Lists> {
  readonly side: L;
  readonly takes: readonly Signed[];
  readonly left: readonly HeldRowOf[];
}

/** The fact again that a stored row is of, by its kind's own schema. */
export type FactIn<S extends FactSchemas<S>> = (
  held: Pick<HeldRowOf, "type" | "fact">,
) => FactOf<S>;

/** A store's rows of every kind. */
export const heldIn = async <S extends FactSchemas<S>>(
  list: FactStore<S>["list"],
  kinds: readonly FactType<S>[],
): Promise<readonly HeldRowOf[]> => {
  const each = await Promise.all(
    kinds.map((kind) =>
      list(kind).then((rows) =>
        rows.map((row) => ({
          type: factTypeNameSchema.parse(kind),
          id: row.id,
          author: row.author,
          fact: row,
        })),
      ),
    ),
  );
  return each.flat();
};

/** Each row that any of them has, once, as the first that has it does. */
const onceIn = (stores: readonly Lists[]): readonly HeldRowOf[] => {
  const all = new Map<FactId, HeldRowOf>();
  for (const { rows } of stores) for (const row of rows) if (!all.has(row.id)) all.set(row.id, row);
  return [...all.values()];
};

/**
 * What each lacks. A row with no author is left, and never signed as the runner (cl-rp1's finding 8 on slice-002a, devalbo: "let's
 * compare for now"); in a store that takes a row from its author alone, another's is left for them.
 */
export const lackedBy = <L extends Lists>(
  stores: readonly L[],
  runner: Agent,
): readonly Lacking<L>[] => {
  const all = onceIn(stores);
  return stores.map((side) => {
    const { copiedBy, rows, neverTakes } = side;
    const had = new Set<FactId>(rows.map(({ id }) => id));
    const lacked = all.filter(({ id }) => !had.has(id) && !neverTakes.has(id));
    const takes = lacked
      .filter((row) => isSigned(row))
      .filter(({ author }) => copiedBy === ANYBODY || author === runner);
    const taken = new Set<FactId>(takes.map(({ id }) => id));
    return { side, takes, left: lacked.filter(({ id }) => !taken.has(id)) };
  });
};

const rowOf = <Row extends RowOfA>({ type, id, author }: Row): Pick<Row, keyof RowOfA> => ({
  type,
  id,
  author,
});

/** What's to be copied, and what's left, each said by its store. */
export const filledBy = (lacking: readonly Lacking<Lists>[]): Filled => ({
  copied: lacking.flatMap(({ side: { store }, takes }) =>
    takes.map((held) => ({ row: rowOf(held), to: store, fact: held.fact })),
  ),
  left: lacking.flatMap(({ side: { store }, left }) =>
    left.map((held) => ({
      row: rowOf(held),
      missingFrom: store,
      why: held.author === null ? "has-no-author" : "its-authors-to-copy",
      fact: held.fact,
    })),
  ),
});
