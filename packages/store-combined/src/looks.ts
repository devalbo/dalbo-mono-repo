import type { FactSchemas, FactType, StoredOf, FactStore } from "dalbo-facts";
import { type ParityGap, StoreParityError } from "dalbo-store-interface";
import type { Explained, ExplainedBy } from "#src/stopped/explained.ts";

/**
 * Parity's two looks (slice-033, Design 5; bug 2). A read takes no lock, so it can list one store
 * before another command's write and the next after it, and find a gap that isn't there. So a gap is
 * looked for once more with every writer held off, and only one still there is thrown.
 */

/** One look: the facts of a type as the first store gives them, and how the others differ. */
export interface Looked<S extends FactSchemas<S>, T extends FactType<S>> {
  readonly rows: readonly StoredOf<S, T>[];
  readonly gaps: readonly ParityGap[];
  /** What any of them has: what's given where the gaps are of a stopped write. */
  readonly every: readonly StoredOf<S, T>[];
}

/** A look at the stores: each one's facts of a type, compared. */
type Look<S extends FactSchemas<S>> = <T extends FactType<S>>(type: T) => Promise<Looked<S, T>>;

/** What's done under their lock: a command's body, and a read's second look, which finishes no stopped write. */
export interface UnderTheLock<S extends FactSchemas<S>> {
  readonly exclusive: FactStore<S>["exclusive"];
  readonly looking: FactStore<S>["exclusive"];
}

/** `look` and what's done under their lock, made the parity store's own, each in its turn. */
export interface Looks<S extends FactSchemas<S>>
  extends UnderTheLock<S>, Pick<FactStore<S>, "list"> {}

/** Whatever gaps there are, refused: one place for every look that finds them. */
export const refuseGaps = (
  { unexplained: gaps, unreadable }: Pick<Explained, "unexplained" | "unreadable">,
  compared: StoreParityError["compared"],
): Promise<void> =>
  gaps.length > 0
    ? Promise.reject(new StoreParityError(gaps, compared, unreadable))
    : Promise.resolve();

/** What a read refuses by: which stores it says were compared, and which gaps a note explains. */
export interface Refusing {
  readonly compared: StoreParityError["compared"];
  readonly explained: ExplainedBy;
}

/** One piece of work at a time, each once every one before it has ended, however that ended. */
class Turns {
  #last: Promise<null> = Promise.resolve(null);

  take<R>(work: () => Promise<R>): Promise<R> {
    const turn = this.#last.then(work);
    this.#last = turn.then(
      () => null,
      () => null,
    );
    return turn;
  }
}

/**
 * A list that finds no gap takes no lock, nor does one whose gaps wait for their author. One that finds another waits its turn, takes `exclusive` and looks
 * again: each write and each second look go one at a time, since a store has one lock to give. No list
 * is made inside a write (slice-033c): a command is given no hold to make one in.
 */
export const looksOver = <S extends FactSchemas<S>>(
  look: Look<S>,
  { exclusive, looking }: UnderTheLock<S>,
  { compared, explained }: Refusing,
): Looks<S> => {
  const turns = new Turns();
  return {
    list: async (type) => {
      const first = await look(type);
      if (first.gaps.length === 0) return first.rows;
      const { unexplained } = await explained.withNoLock(first.gaps);
      if (unexplained.length === 0) return first.every;
      return turns.take(() =>
        looking(async () => {
          const { every, gaps } = await look(type);
          const left = await explained.underTheLock(gaps);
          await refuseGaps(left, compared);
          return every;
        }),
      );
    },
    exclusive: (body) => turns.take(() => exclusive(body)),
    looking: (body) => turns.take(() => looking(body)),
  };
};
