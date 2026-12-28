import { generated } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { type Queue, queuePlayed } from "#tests/helpers/inMemory/bothAges.ts";

/** An older dalbo's suites and this one's in one queue (slice-031h4): the older ones ask for all they want, and never write what they need. */

const ORDERS = 300;
const STEPS = 40;

const all: Queue[] = [];
const played = (): readonly Queue[] => {
  if (all.length === 0) {
    generated(ORDERS, (random) => {
      all.push(queuePlayed(random, STEPS));
    });
  }
  return all;
};

describe("suites of an older dalbo and of this one, in one queue", () => {
  it("never go over the limit, and none starts on what one ahead of it needs", () => {
    // Act
    const wrong = played().flatMap((each) => each.wrong);

    // Assert
    expect(wrong).toStrictEqual([]);
  });

  it("start, each of both, once those there have ended", () => {
    // Act
    const queues = played();

    // Assert
    const left = queues.flatMap(({ there }) => there.filter(({ workers }) => workers.length === 0));
    expect(left).toStrictEqual([]);
    expect(
      queues.filter(({ started }) => started.older > 2 && started.newer > 2).length,
    ).toBeGreaterThan(ORDERS / 2);
  });
});
