import { testRunOf } from "dalbo-vitest-preset";

/** How many stores more than a check's own are tried, by which run it is (slice-062d, Design 8): what meets by chance is met more often. */
const MORE = { quick: 0, check: 0, whole: 10, daily: 30 };
export const MORE_TRIES = MORE[testRunOf()];
