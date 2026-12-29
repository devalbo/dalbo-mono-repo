import { seededRandom } from "dalbo-vitest-preset";
import type { Seed } from "#tests/stress/judging/daily.contract.ts";
import type { Ran } from "#tests/stress/judging/judged.contract.ts";

/** Commands started in the seed's order, each up to 40 ms after the one before: so they meet at different steps. */
export const atOnce = async (
  seed: Seed,
  starts: readonly (() => Promise<readonly Ran[]>)[],
): Promise<readonly Ran[]> => {
  const random = seededRandom(seed);
  const left = [...starts];
  const running: Promise<readonly Ran[]>[] = [];
  while (left.length > 0) {
    running.push(...left.splice(random.below(left.length), 1).map((start) => start()));
    const pause = random.below(40);
    await new Promise((resolve) => {
      setTimeout(resolve, pause);
    });
  }
  const ran = await Promise.all(running);
  return ran.flat();
};
