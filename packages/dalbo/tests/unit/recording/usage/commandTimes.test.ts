import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { momentSchema, type Stretch } from "#src/recording/trouble/trouble.contract.ts";
import {
  type CommandSeen,
  commandTimesOf,
  type CoreSeen,
} from "#src/recording/usage/commandTimes.ts";
import {
  commandTimesSchema,
  type CommandTimes,
  type StepKind,
} from "#src/recording/usage/commandTimes.contract.ts";

/** A command's time in parts that no two have at once (slice-031i, Design 2), and what it had a core for (Design 3). */

type Ms = z.input<typeof momentSchema>;

const { pid, beganAt } = commandTimesSchema.shape;
const from = (start: Ms, end: Ms): Stretch => ({
  from: momentSchema.parse(start),
  to: momentSchema.parse(end),
});
const step = (kind: StepKind, start: Ms, end: Ms): CommandSeen["steps"][number] => ({
  kind,
  ...from(start, end),
});

/** Begun at 1000 by the steps' clock, and there for `ms`. */
const ranFor = (ms: Ms) => ({
  pid: pid.parse(4242),
  beganAt: beganAt.parse(1_798_443_000_000),
  endedAt: beganAt.parse(1_798_443_000_000 + ms),
});
const NO_CORE: CoreSeen = {
  idleMs: momentSchema.parse(0),
  hadCoreMs: momentSchema.parse(0),
  syncMs: momentSchema.parse(0),
};

/** The four parts, in the order of who has the time first. */
const partsOf = (its: CommandTimes) => [
  its.waitingForLocksMs,
  its.inProgramsMs,
  its.inStoresMs,
  its.ownWorkMs,
];
const partsWith = (steps: CommandSeen["steps"], ...waits: readonly Stretch[]) =>
  partsOf(commandTimesOf(ranFor(100), { whole: from(1000, 1100), waits, steps }, NO_CORE));

describe("a command's time (slice-031i)", () => {
  it.each([
    { what: "with no step is its own", steps: [], parts: [0, 0, 0, 100] },
    { what: "in a store", steps: [step("store", 1010, 1040)], parts: [0, 0, 30, 70] },
    {
      what: "in two stores at once is told once",
      steps: [step("store", 1010, 1040), step("store", 1020, 1060)],
      parts: [0, 0, 50, 50],
    },
    {
      what: "in git and a store at once is git's",
      steps: [step("store", 1000, 1050), step("program", 1040, 1080)],
      parts: [0, 40, 40, 20],
    },
    {
      what: "in a lock timed as a step is the lock's",
      steps: [step("lock", 1000, 1010)],
      parts: [10, 0, 0, 90],
    },
    {
      what: "in a step of neither kind is its own",
      steps: [step("neither", 1000, 1050)],
      parts: [0, 0, 0, 100],
    },
    {
      what: "in a step begun before it and ended after is no more than its whole",
      steps: [step("store", 900, 1200)],
      parts: [0, 0, 100, 0],
    },
  ])("$what", ({ steps, parts }) => {
    // Act
    const said = partsWith(steps);

    // Assert
    expect(said).toStrictEqual(parts);
  });

  it("waiting for a lock inside a store's write is the lock's", () => {
    // Act
    const said = partsWith([step("store", 1000, 1080)], from(1020, 1050));

    // Assert
    expect(said).toStrictEqual([30, 0, 50, 20]);
  });
});

describe("a command's parts added up (slice-031i)", () => {
  it("comes to its whole to the ms, whatever parts of one its steps ended on", () => {
    // Arrange
    const steps = [step("program", 1000.4, 1010.9), step("store", 1010.9, 1033.3)];

    // Act
    const said = partsWith(steps, from(1040.2, 1050.8));

    // Assert
    expect(said.reduce((sum, ms) => sum + ms, 0)).toBe(100);
    expect(said).toStrictEqual([10, 11, 22, 57]);
  });

  it("is none where the computer's clock was set back while it ran", () => {
    // Act
    const its = commandTimesOf(
      ranFor(-5),
      { whole: from(1000, 1100), waits: [], steps: [step("store", 1000, 1050)] },
      NO_CORE,
    );

    // Assert
    expect(partsOf(its)).toStrictEqual([0, 0, 0, 0]);
  });
});

const coreWith = (idle: Ms, had: Ms, sync: Ms) => {
  const core: CoreSeen = {
    idleMs: momentSchema.parse(idle),
    hadCoreMs: momentSchema.parse(had),
    syncMs: momentSchema.parse(sync),
  };
  const its = commandTimesOf(ranFor(100), { whole: from(1000, 1100), waits: [], steps: [] }, core);
  return [its.nothingToDoMs, its.hadCoreMs, its.wantedCoreMs];
};

describe("what a command had a core for (slice-031i)", () => {
  it.each([
    { what: "leaves what it wanted one for", idle: 30, had: 50, sync: 0, wanted: 20 },
    {
      what: "has a program waited for the sync way taken off",
      idle: 0,
      had: 50,
      sync: 40,
      wanted: 10,
    },
    {
      what: "is none wanted where the two clocks would make it less",
      idle: 60,
      had: 50,
      sync: 0,
      wanted: 0,
    },
  ])("$what", ({ idle, had, sync, wanted }) => {
    // Act
    const its = coreWith(idle, had, sync);

    // Assert
    expect(its).toStrictEqual([idle, had, wanted]);
  });
});
