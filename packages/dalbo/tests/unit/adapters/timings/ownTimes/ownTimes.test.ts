import { existsSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { durationMsSchema, filePathSchema, waitSeenSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { goingTold, programSync, stepTold, WAITS_TOLD } from "#src/adapters/timings/ownTimes.ts";
import { momentSchema } from "#src/recording/trouble/trouble.contract.ts";
import { freshFile, inTest, linesOf, ranFor100 } from "./ran.ts";
import { inAStore, step } from "./stepsDone.ts";

/** Where a process's own time went, said as it ends to the test that started it (slice-031i, Design 1). */

describe("a process's own times (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("are one line, as it ends, of what it did from its first", () => {
    // Arrange
    const file = freshFile();

    // Act
    ranFor100(inTest(file), (at) => {
      inAStore();
      at(1070);
      WAITS_TOLD.waited(
        waitSeenSchema.parse({ lock: "folder", waitedMs: durationMsSchema.parse(20), seen: [] }),
      );
      WAITS_TOLD.refused("folder");
      WAITS_TOLD.held("sqlite", durationMsSchema.parse(60));
    });

    // Assert
    expect(linesOf(file)).toMatchObject([
      {
        pid: process.pid,
        beganAt: 1_798_443_001_000,
        endedAt: 1_798_443_001_100,
        waitingForLocksMs: 20,
        inProgramsMs: 0,
        inStoresMs: 30,
        ownWorkMs: 50,
      },
    ]);
  });
});

describe("what a process was still doing as it ended (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is among its times", () => {
    // Arrange
    const file = freshFile();
    const waits = [{ from: momentSchema.parse(1080), to: momentSchema.parse(1100) }];

    // Act
    ranFor100(inTest(file), () => {
      goingTold(() => ({ waits, steps: [step("program", 1050, 1100)] }));
    });

    // Assert
    expect(linesOf(file)).toMatchObject([
      { waitingForLocksMs: 20, inProgramsMs: 30, ownWorkMs: 50 },
    ]);
  });
});

describe("a process's programs and its core (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("a program waited for the sync way is among its programs, and isn't wanting a core", () => {
    // Arrange
    const file = freshFile();
    vi.spyOn(performance, "eventLoopUtilization").mockReturnValue({
      idle: 10,
      active: 0,
      utilization: 0,
    });
    vi.spyOn(process, "threadCpuUsage").mockReturnValue({ user: 25_000, system: 5000 });

    // Act
    ranFor100(inTest(file), (at) => {
      programSync(() => {
        at(1040);
      });
    });

    // Assert
    expect(linesOf(file)).toMatchObject([
      { inProgramsMs: 40, ownWorkMs: 60, nothingToDoMs: 10, hadCoreMs: 30, wantedCoreMs: 20 },
    ]);
  });
});

describe("a process's waits for a lock and its core (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // SQLite's stops the thread, so the loop says nothing of it (cl-rp1/951).
  it.each([
    { lock: "sqlite", wantedCoreMs: 20 },
    { lock: "folder", wantedCoreMs: 60 },
  ])("$lock's wait leaves $wantedCoreMs ms of wanting one", ({ lock, wantedCoreMs }) => {
    // Arrange
    const file = freshFile();
    vi.spyOn(performance, "eventLoopUtilization").mockReturnValue({
      idle: 10,
      active: 0,
      utilization: 0,
    });
    vi.spyOn(process, "threadCpuUsage").mockReturnValue({ user: 25_000, system: 5000 });

    // Act
    ranFor100(inTest(file), (at) => {
      at(1040);
      WAITS_TOLD.waited(
        waitSeenSchema.parse({ lock, waitedMs: durationMsSchema.parse(40), seen: [] }),
      );
    });

    // Assert
    expect(linesOf(file)).toMatchObject([
      { waitingForLocksMs: 40, inProgramsMs: 0, ownWorkMs: 60, wantedCoreMs },
    ]);
  });
});

describe("a file with another process's times (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("has this one's after them", () => {
    // Arrange
    const file = freshFile();
    ranFor100(inTest(file), inAStore);
    vi.restoreAllMocks();

    // Act
    ranFor100(inTest(file), () => {
      stepTold(step("store", 1000, 1100));
    });

    // Assert
    expect(linesOf(file).map(({ inStoresMs }) => inStoresMs)).toStrictEqual([30, 100]);
  });
});

describe("a process that tells no times (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { where: "with no test's store", store: undefined },
    { where: "with a test's store that's empty", store: "" },
  ])("writes nothing $where", ({ store }) => {
    // Arrange
    const file = freshFile();

    // Act
    const left = ranFor100({ TEST_DALBO_STORE_DIR: store, TEST_DALBO_TIMES_FILE: file }, inAStore);

    // Assert
    expect(existsSync(file)).toBe(false);
    expect(left).toBe(0);
  });

  it("has nothing to do as it ends where no file is named", () => {
    // Arrange
    const vars = { TEST_DALBO_STORE_DIR: "/store" };

    // Act
    const left = ranFor100(vars, inAStore);

    // Assert
    expect(left).toBe(0);
  });

  it("ends as it would where its file can't be written", () => {
    // Arrange
    const file = filePathSchema.parse(join(tempFolder("dalbo-own-times-"), "none", "times.jsonl"));

    // Act
    const left = ranFor100(inTest(file), inAStore);

    // Assert
    expect(left).toBe(1);
    expect(existsSync(file)).toBe(false);
  });
});

describe("a process whose times can't be worked out (slice-031i)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ends as it would, and writes nothing", () => {
    // Arrange
    const file = freshFile();
    vi.spyOn(performance, "eventLoopUtilization").mockReturnValue({
      idle: Number.NaN,
      active: 0,
      utilization: 0,
    });

    // Act
    const left = ranFor100(inTest(file), inAStore);

    // Assert
    expect(left).toBe(1);
    expect(existsSync(file)).toBe(false);
  });
});
