import { performance } from "node:perf_hooks";
import { storeFolderSchema } from "dalbo-facts";
import { UNNAMED, waitUnseen } from "dalbo-facts/shared-test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stepsInto } from "#src/adapters/timings/steps.ts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { watchedBy } from "#src/adapters/timings/watchedBy.ts";
import { ms } from "#tests/unit/recording/trouble/watch/bench.ts";
import { begun, freshFile, inTest, linesOf } from "./ran.ts";

/** What a command is timed and watched by tells its own times too (slice-031i, Design 1). */

const now = () => performance.now();
const FOLDER = storeFolderSchema.parse("/store");

describe("a command's steps, told to its own times (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("are each step as it's done", async () => {
    // Arrange
    const file = freshFile();
    const steps = stepsInto(now, new Map()).of("store");
    const { at, ends } = begun(inTest(file));

    // Act
    await steps.time("sqlite open", () => {
      at(1030);
      return Promise.resolve();
    });
    ends();

    // Assert
    expect(linesOf(file)).toMatchObject([{ inStoresMs: 30, ownWorkMs: 70 }]);
  });
});

describe("a command's waits, told to its own times (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("are each wait for a lock, and the one that isn't over", async () => {
    // Arrange
    const file = freshFile();

    const { at, ends } = begun(inTest(file));
    const { times, naming } = watchedBy(timingOn(now), UNNAMED, { inTest: true, limitMs: null });

    // Act
    at(1020);
    times.waited(waitUnseen("folder", ms(20)));
    at(1070);
    await naming.notesIn(FOLDER).who("folder");
    ends();

    // Assert
    expect(linesOf(file)).toMatchObject([{ waitingForLocksMs: 50, ownWorkMs: 50 }]);
  });

  it("are no wait where every one is over as it ends", () => {
    // Arrange
    const file = freshFile();
    const { at, ends } = begun(inTest(file));
    const { times } = watchedBy(timingOn(now), UNNAMED, { inTest: true, limitMs: null });

    // Act
    at(1020);
    times.waited(waitUnseen("folder", ms(20)));
    ends();

    // Assert
    expect(linesOf(file)).toMatchObject([{ waitingForLocksMs: 20, ownWorkMs: 80 }]);
  });
});
