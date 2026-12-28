import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import { type Bench, bench, only, RUN } from "./bench.ts";

/** What a command is still at as its report is made is in it, and says so (slice-033d, Design 4). */

const STUCK = shownWords("evolu keep");

/** What the timer told of `label`, `begins` having begun and nothing of it ended, 120 ms on. */
const stuckIn = async (at: Bench, begins: () => void) => {
  const told: ReturnType<typeof only>[] = [];
  await watching(at.ctx, RUN, async () => {
    begins();
    at.pass(120);
    at.timerGoes();
    await new Promise((done) => {
      setImmediate(done);
    });
    told.push(only(at));
    at.held("folder", 120);
  });
  return told;
};

describe("a report of a command that's stuck (slice-033d)", () => {
  it("has the hold it's in with its time so far, the step it's at in it, and says it's over its time", async () => {
    // Arrange
    const at = bench({});

    // Act
    const told = await stuckIn(at, () => {
      at.has("folder");
      at.pass(10);
      at.does(STUCK);
    });

    // Assert
    expect(told).toMatchObject([
      {
        ended: false,
        troubles: [{ is: "held-too-long", lock: "folder", ms: 130 }, { is: "too-slow" }],
        holds: [
          {
            ended: false,
            ms: 130,
            steps: [{ step: STUCK, ms: 120, ended: false, through: null }],
            inNoStepMs: 10,
          },
        ],
        outside: [],
        outsideInNoStepMs: 0,
      },
    ]);
  });

  it("has a step that's in no hold, and the time in none", async () => {
    // Arrange
    const at = bench({});

    // Act
    const told = await stuckIn(at, () => {
      at.pass(30);
      at.does(STUCK);
    });

    // Assert
    expect(told).toMatchObject([
      { holds: [], outside: [{ step: STUCK, ended: false, ms: 120 }], outsideInNoStepMs: 30 },
    ]);
  });
});

describe("a report of one run in another (slice-033d)", () => {
  it("has nothing begun before it: that's the command's it was run in", async () => {
    // Arrange
    const at = bench({});
    at.has("folder");
    at.does(STUCK);
    at.pass(5);

    // Act
    const told = await stuckIn(at, () => {
      // nothing of its own
    });

    // Assert
    expect(told).toMatchObject([{ holds: [], outside: [], outsideInNoStepMs: 120 }]);
  });
});
