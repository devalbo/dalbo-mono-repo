import { setTimeout as after } from "node:timers/promises";
import { firstSeed, type Random, seededRandom } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { type Workers, workersSchema } from "#src/machine.contract.ts";
import type { FolderPath } from "#src/node/places.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/**
 * cl-rp1's case 25 of slice-031h2: real processes killed at random for a minute. The witness is each process's own word for what
 * it has, from when it said so to when it was killed, so it never counts one too many, and it asks the record nothing.
 */

const A_MINUTE_MS: Wait = 60_000;
const LIMIT_MS: Wait = 100_000;
/** At once, each followed by another as it's killed. */
const LANES = [1, 2, 3, 4, 5, 6, 7, 8];

interface Held {
  readonly workers: Workers;
  readonly from: ReturnType<typeof Date.now>;
  readonly till: ReturnType<typeof Date.now>;
}
/** One process that asks for workers, killed within three seconds or so: what it had, if it had any by then. */
const killedAtRandom = async (home: FolderPath, random: Random): Promise<readonly Held[]> => {
  const least = 1 + random.below(6);
  const asked = { least, most: least + random.below(7) };
  const its = acting(home, [{ does: "asks", asked }, { does: "stays" }], 20);
  const has = its.had("asks").then(
    (had) => ({ workers: workersSchema.parse(had), from: Date.now() }),
    () => null,
  );
  await Promise.race([has, after(random.below(3000))]);
  await after(random.below(300));
  const till = Date.now();
  its.child.kill("SIGKILL");
  const had = await has;
  return had !== null && had.from < till ? [{ ...had, till }] : [];
};
/** One after another, till `until`. */
const lane = async (home: FolderPath, random: Random, until: Held["till"]) => {
  const held: Held[] = [];
  while (Date.now() < until) {
    const its = await killedAtRandom(home, random);
    held.push(...its);
  }
  return held;
};
/** The most that were had at once: it can only rise as one starts, so it's looked at then. */
const mostAtOnce = (all: readonly Held[]) =>
  Math.max(
    ...all.map(({ from }) =>
      all
        .filter((each) => each.from <= from && from < each.till)
        .reduce((sum, { workers }) => sum + workers, 0),
    ),
  );

describe("25: processes killed at random for a minute", () => {
  it("never have more than the limit between them", { timeout: LIMIT_MS }, async () => {
    // Arrange
    const home = aHome();
    const random = seededRandom(firstSeed());
    const until = Date.now() + A_MINUTE_MS;

    // Act
    const lanes = await Promise.all(LANES.map(() => lane(home, random, until)));

    // Assert
    const held = lanes.flat();
    const over = rowsOf(home, 'select * from changes where used > "limit"');
    expect(held.length).toBeGreaterThan(60);
    expect(mostAtOnce(held)).toBeLessThanOrEqual(13);
    expect(over).toEqual([]);
  });
});
