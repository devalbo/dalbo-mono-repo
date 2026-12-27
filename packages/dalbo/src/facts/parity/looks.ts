import type { FactSchemas, FactType, StoredOf, FactStore } from "dalbo-facts";
import { type ParityGap, StoreParityError } from "./gaps.ts";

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
export const refuseGaps = (gaps: readonly ParityGap[]): void => {
  if (gaps.length > 0) throw new StoreParityError(gaps);
};

/** The look's facts, or its gaps thrown. */
const agreed = <S extends FactSchemas<S>, T extends FactType<S>>({ rows, gaps }: Looked<S, T>) => {
  refuseGaps(gaps);
  return rows;
};

/**
 * A list that finds no gap takes no lock. One that does waits its turn, takes `exclusive` and looks
 * again: a command's `exclusive` and each second look go one at a time, since a store has one lock to
 * give. A list begun inside the command's own body looks once if that same body still runs as the look
 * ends: no other write landed, and waiting would be on itself. One that outlasts the body looks again,
 * though another body runs by then (C21).
 */
export const looksOver = <S extends FactSchemas<S>>(
  look: Look<S>,
  exclusive: FactStore<S>["exclusive"],
): Looks<S> => {
  // Which command's own body runs, if any: not Node's async context, which browsers don't have.
  let running: symbol | null = null;
  let last: Promise<unknown> = Promise.resolve();
  /** `work` once every turn before it has ended, however each ended. */
  const inTurn = <R>(work: () => Promise<R>): Promise<R> => {
    const turn = last.then(work);
    last = turn.catch(() => null);
    return turn;
  };
  return {
    list: async (type) => {
      const begunIn = running;
      const first = await look(type);
      const outlasted = begunIn === null || begunIn !== running;
      if (first.gaps.length === 0 || !outlasted) return agreed(first);
      return inTurn(() => exclusive(async () => agreed(await look(type))));
    },
    // The body's own would wait on itself for ever. It can't be told from another's asked for
    // while the body runs, so that throws too: a command opens one store, and has one body (C13).
    exclusive: (body) =>
      running === null
        ? inTurn(() =>
            exclusive(async () => {
              running = Symbol("a command's body");
              try {
                return await body();
              } finally {
                running = null;
              }
            }),
          )
        : Promise.reject(
            new Error("can't happen: `exclusive` asked for while a command's body runs"),
          ),
  };
};
