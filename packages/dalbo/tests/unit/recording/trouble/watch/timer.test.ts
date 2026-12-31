import type { ShownWords } from "dalbo-brands";
import type { DurationMs } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import type { Report } from "#src/recording/trouble/trouble.contract.ts";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import { type Bench, bench, only, RUN } from "./bench.ts";

/** A command past its time, told while it runs; and one whose process ends before it does (slice-033d, Designs 3, 6 and 7). */

/** Everything that's due has been done. */
const settled = () =>
  new Promise((done) => {
    setImmediate(done);
  });

/** A run that's past its time, told of as its timer goes; `then` is what it does after. */
const pastItsTime = (at: Bench, then: () => void) =>
  watching(at.ctx, RUN, async () => {
    at.pass(100);
    at.timerGoes();
    await settled();
    then();
  });

/** What one that waited past its time says, as that's due. */
const DUE =
  /^dalbo: trouble: label: 0\.1 s of its own time; mostly kept waiting by .*: .*\/1\.json$/u;

const nothing = (): void => {
  // it only goes on
};

describe("a command past its time (slice-033d, Design 7)", () => {
  it("is told as it's due, by a line and a report that says it hasn't ended", async () => {
    // Arrange
    const at = bench({});

    // Act
    const [reports, lines] = [
      vi.fn<(report?: Report) => void>(),
      vi.fn<(said: readonly ShownWords[]) => void>(),
    ];
    await pastItsTime(at, () => {
      reports(only(at));
      lines([...at.fake.printedError]);
    });

    // Assert
    expect(reports.mock.calls).toMatchObject([
      [{ ended: false, troubles: [{ is: "too-slow", ownMs: 100 }] }],
    ]);
    expect(lines.mock.calls).toStrictEqual([[[expect.stringMatching(DUE)]]]);
  });

  it("goes on, and as it ends the same file has the whole of it, named by when it was first told, with no second line", async () => {
    // Arrange
    const at = bench({});

    // Act
    await pastItsTime(at, () => {
      at.pass(60);
      at.held("folder", 60);
    });

    // Assert
    expect(only(at)).toMatchObject({
      at: "2026-12-28T04:00:00.160Z",
      firstToldAt: "2026-12-28T04:00:00.100Z",
      ended: true,
      tookMs: 160,
      troubles: [{ is: "held-too-long" }, { is: "too-slow", ownMs: 160 }],
    });
    expect(at.over).toStrictEqual([...at.files.keys()]);
    expect(at.last).toStrictEqual([]);
    expect(at.fake.printedError).toHaveLength(1);
  });
});

describe("what's told once a command past its time ends (slice-033d, Design 6)", () => {
  it("keeps what it was told of where nothing's wrong with the whole", async () => {
    // Arrange
    const at = bench({});

    // Act
    await pastItsTime(at, () => {
      at.waited("folder", 100);
    });

    // Assert
    expect(only(at)).toMatchObject({ ended: true, troubles: [{ is: "too-slow", ownMs: 100 }] });
  });

  it("is written over nowhere, where its first report wasn't kept", async () => {
    // Arrange
    const at = bench({ keeps: { is: "day-full" } });

    // Act
    await pastItsTime(at, nothing);

    // Assert
    expect(at.over).toStrictEqual([]);
    expect(at.fake.printedError).toStrictEqual([
      "dalbo: trouble: label: 0.1 s of its own time; mostly kept waiting by the computer or the network, at work for 0.0 s of 0.1 s: not kept, 200 today already",
    ]);
  });
});

/** How long each timer was set for, as it's set and each time it goes. */
const setFor = async (at: Bench, each: readonly (() => void)[]) => {
  const times: DurationMs[] = [];
  await watching(at.ctx, RUN, async () => {
    times.push(...at.timers.values());
    for (const next of each) {
      next();
      at.timerGoes();
      times.push(...at.timers.values());
    }
    await settled();
  });
  return times;
};

describe("the timer (slice-033d, Design 7)", () => {
  it("is set for what's left of its own time, and no time waited is its own", async () => {
    // Arrange
    const at = bench({});

    // Act
    const times = await setFor(at, [
      () => {
        at.pass(100);
        at.waited("folder", 70);
      },
    ]);

    // Assert
    expect(times).toStrictEqual([100, 70]);
    expect(at.fake.printedError).toStrictEqual([]);
  });

  it("looks no sooner than in 50 ms while a lock's waited for, though little is left", async () => {
    // Arrange
    const at = bench({});

    // Act
    const times = await setFor(at, [
      () => {
        at.pass(90);
        at.waits();
        at.pass(500);
      },
      () => {
        at.waited("folder", 500);
      },
    ]);

    // Assert
    expect(times).toStrictEqual([100, 50, 10]);
  });
});

describe("where the timer is none, or is stopped (slice-033d, Design 7)", () => {
  it("is none for a command with no longest time, whose holds are looked at all the same", async () => {
    // Arrange
    const at = bench({ limits: { is: "none", holdMs: 50, why: "it runs till it's stopped" } });

    // Act
    const times = await setFor(at, [
      () => {
        at.pass(9000);
        at.held("folder", 60);
      },
    ]);

    // Assert
    expect(times).toStrictEqual([]);
    expect(only(at)?.troubles).toMatchObject([{ is: "held-too-long", ms: 60 }]);
  });

  it("is stopped as the command ends, and so is what waits for its process to", async () => {
    // Arrange
    const at = bench({});

    // Act
    await watching(at.ctx, RUN, () => Promise.resolve("done"));

    // Assert
    expect([at.timers.size, at.drained.size, at.crashed.size]).toStrictEqual([0, 0, 0]);
  });
});

describe("a process that ends before its command does (slice-033d, Design 3)", () => {
  it("is told as Node has nothing left to wait for, and once", async () => {
    // Arrange
    const at = bench({});

    // Act
    await watching(at.ctx, RUN, async () => {
      at.waited("folder", 90, "refused");
      for (const told of at.drained) told();
      await settled();
    });

    // Assert
    expect(only(at)).toMatchObject({
      ended: false,
      troubles: [{ is: "lock-refused" }, { is: "nothing-left-to-wait-for" }],
    });
    expect(at.last).toHaveLength(1);
  });

  it("is told by what was thrown outside any call, and once", async () => {
    // Arrange
    const at = bench({});
    const error = new RangeError("the words of a message");

    // Act
    const run = watching(at.ctx, RUN, async () => {
      await Promise.all([...at.crashed].map((told) => told(error)));
      throw error;
    });

    // Assert
    await expect(run).rejects.toBe(error);
    expect(only(at)).toMatchObject({
      ended: false,
      troubles: [{ is: "unknown-error", name: "RangeError" }],
    });
  });
});
