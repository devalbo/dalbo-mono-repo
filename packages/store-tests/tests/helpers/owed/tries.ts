import { testRunOf } from "dalbo-vitest-preset";

/** How many stores more than a check's own are tried, by which run it is (slice-062d, Design 8): what meets by chance is met more often. */
const MORE = { quick: 0, check: 0, whole: 10, daily: 30 };
export const MORE_TRIES = MORE[testRunOf()];

/** Each of `items` done once the one before it is over; what came of each, in order. */
export const inTurn = async <I, T>(
  items: readonly I[],
  does: (item: I) => Promise<T>,
): Promise<readonly T[]> => {
  const came = new Set<{ readonly it: T }>();
  for (const item of items) {
    const it = await does(item);
    came.add({ it });
  }
  return [...came].map(({ it }) => it);
};
