import { setTimeout as after } from "node:timers/promises";
import { firstSeed, seededRandom, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { type Workers, workersSchema } from "#src/machine.contract.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { acting, rowsOf } from "#tests/helpers/cases/acting.ts";

/**
 * cl-rp1's case 25 of slice-031h2: real processes killed at random for a minute. The witness is each process's own word for what
 * it has, from when it said so to when it was killed, so it never counts one too many, and it asks the record nothing.
 */

const A_MINUTE_MS = 60_000;
const LIMIT_MS = 100_000;
/** At once, each followed by another as it's killed. */
const LANES = [1, 2, 3, 4, 5, 6, 7, 8];

interface Held {
  readonly workers: Workers;
  readonly from: ReturnType<typeof Date.now>;
  readonly till: ReturnType<typeof Date.now>;
}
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
    const home = folderPathSchema.parse(tempFolder("shared-cases-"));
    const random = seededRandom(firstSeed());
    const until = Date.now() + A_MINUTE_MS;
    const held: Held[] = [];
    const lane = async () => {
      while (Date.now() < until) {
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
        if (had !== null && had.from < till) held.push({ ...had, till });
      }
    };

    // Act
    await Promise.all(LANES.map(() => lane()));

    // Assert
    const over = rowsOf(home, 'select * from changes where used > "limit"');
    expect(held.length).toBeGreaterThan(60);
    expect(mostAtOnce(held)).toBeLessThanOrEqual(13);
    expect(over).toEqual([]);
  });
});
