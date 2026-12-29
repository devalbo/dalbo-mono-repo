import type { canonicalJson, FactId } from "dalbo-facts";

/**
 * Rows, each given once however many times its line is in the logs (slice-062c): a merge of two branches' logs, or a hand, can
 * leave a line twice, and no other store can hold a row so. Reading only: every line stays where it is.
 */

/** What makes a row the one it is: its id, and all it says but where it was found, asked only where its id is met again. */
interface Same {
  readonly id: FactId;
  readonly says: () => ReturnType<typeof canonicalJson>;
}

/** `rows` without the ones an earlier one is the same as. Two with one id that say different things are both given. */
export const eachOnce = <R>(rows: readonly R[], sameBy: (row: R) => Same): readonly R[] => {
  const met = new Map<FactId, readonly Same[]>();
  return rows.filter((row) => {
    const one = sameBy(row);
    const before = met.get(one.id) ?? [];
    met.set(one.id, [...before, one]);
    return !before.some((other) => other.says() === one.says());
  });
};
