import type { CheckResult, CountsBetween, CountsTrend, CountTrend } from "dalbo-brands";

/** Each count over the commits it was kept at, and what moved between two (slice-023h). */

const ofKey = ({ of, in: where }: CheckResult["counts"][number]) => JSON.stringify([of, where]);

/** What moved, a line a place: what rose first, the most first; then what fell. */
export const countsBetween: CountsBetween = (was, now) => {
  const before = new Map(was.counts.map((count) => [ofKey(count), count]));
  const after = new Map(now.counts.map((count) => [ofKey(count), count]));
  return [...new Map([...before, ...after])]
    .map(([key, count]) => ({
      of: count.of,
      in: count.in,
      was: before.get(key)?.many ?? 0,
      now: after.get(key)?.many ?? 0,
    }))
    .filter((moved) => moved.was !== moved.now)
    .toSorted(mostRisenFirst);
};

interface Moved {
  readonly was: CountTrend["at"][number]["many"];
  readonly now: CountTrend["at"][number]["many"];
}
const by = ({ was, now }: Moved) => now - was;
/** What rose, the most first; then what fell, the most first; then what's the same. */
const mostRisenFirst = (one: Moved, other: Moved) => {
  const [a, b] = [by(one), by(other)];
  return Math.sign(b) - Math.sign(a) || Math.abs(b) - Math.abs(a);
};

const manyOf = ({ counts }: CheckResult, of: CountTrend["of"]) =>
  counts.filter((count) => count.of === of).reduce((sum, { many }) => sum + many, 0);

/** The last two times one was counted; the same twice, where it's been once. */
export const lastTwo = ({ at }: CountTrend): Moved => {
  const start: Moved = { was: 0, now: 0 };
  return at.reduce(
    (two, { many }, place) => ({ was: place === 0 ? many : two.now, now: many }),
    start,
  );
};

/** By when each was counted, oldest first. */
export const oldestFirst = (kept: readonly CheckResult[]): readonly CheckResult[] =>
  kept.toSorted((one, other) => Date.parse(one.countedAt) - Date.parse(other.countedAt));

/**
 * Each thing counted, over every commit its checker counted at: none where it looked and found none, and not there where it
 * wasn't run. What rose since the time before is first.
 */
export const countsTrend: CountsTrend = (kept) =>
  [...Map.groupBy(oldestFirst(kept), ({ checker }) => checker)]
    .flatMap(([checker, results]) =>
      [...new Set(results.flatMap(({ counts }) => counts.map(({ of }) => of)))].map((of) => ({
        checker,
        of,
        at: results.map((result) => ({
          commit: result.commit,
          countedAt: result.countedAt,
          many: manyOf(result, of),
        })),
      })),
    )
    .toSorted((one, other) => mostRisenFirst(lastTwo(one), lastTwo(other)));
