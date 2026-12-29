import type { FactSchemas, FactType, StoredOf, FactStore } from "dalbo-facts";
import { type ParityGap, StoreParityError } from "dalbo-store-interface";

/**
 * Parity's two looks (slice-033, Design 5; bug 2). A read takes no lock, so it can list one store
 * before another command's write and the next after it, and find a gap that isn't there. So a gap is
 * looked for once more with every writer held off, and only one still there is thrown.
 */

/** One look: the facts of a type as the first store gives them, and how the others differ. */
export interface Looked<S extends FactSchemas<S>, T extends FactType<S>> {
  readonly rows: readonly StoredOf<S, T>[];
  readonly gaps: readonly ParityGap[];
}

/** A look at the stores: each one's facts of a type, compared. */
type Look<S extends FactSchemas<S>> = <T extends FactType<S>>(type: T) => Promise<Looked<S, T>>;

/** `look` and the stores' own `exclusive`, made the parity store's list and `exclusive`. */
export type Looks<S extends FactSchemas<S>> = Pick<FactStore<S>, "list" | "exclusive">;

/** Whatever gaps there are, thrown: one place for every look that finds them. */
export const refuseGaps = (
  gaps: readonly ParityGap[],
  compared: StoreParityError["compared"],
): void => {
  if (gaps.length > 0) throw new StoreParityError(gaps, compared);
};

/** The look's facts, or its gaps thrown. */
const agreed = <S extends FactSchemas<S>, T extends FactType<S>>(
  { rows, gaps }: Looked<S, T>,
  compared: StoreParityError["compared"],
) => {
  refuseGaps(gaps, compared);
  return rows;
};

/**
 * A list that finds no gap takes no lock. One that does waits its turn, takes `exclusive` and looks
 * again: each write and each second look go one at a time, since a store has one lock to give. No list
 * is made inside a write (slice-033c): a command is given no hold to make one in.
 */
export const looksOver = <S extends FactSchemas<S>>(
  look: Look<S>,
  exclusive: FactStore<S>["exclusive"],
  compared: StoreParityError["compared"],
): Looks<S> => {
  let last: Promise<unknown> = Promise.resolve();
  /** `work` once every turn before it has ended, however each ended. */
  const inTurn = <R>(work: () => Promise<R>): Promise<R> => {
    const turn = last.then(work);
    last = turn.catch(() => null);
    return turn;
  };
  return {
    list: async (type) => {
      const first = await look(type);
      if (first.gaps.length === 0) return agreed(first, compared);
      return inTurn(() => exclusive(async () => agreed(await look(type), compared)));
    },
    exclusive: (body) => inTurn(() => exclusive(body)),
  };
};
