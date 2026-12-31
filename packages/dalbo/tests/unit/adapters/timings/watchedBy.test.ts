import {
  lockWaitMsSchema,
  namedOnce,
  notHad,
  realClock,
  StoreLocked,
  storeFolderSchema,
} from "dalbo-facts";
import { UNNAMED, unparted, waitUnseen } from "dalbo-facts/shared-test";
import { shownWords } from "dalbo-brands";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nodeReports } from "#src/adapters/node/kept/troubleReports.ts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { type Watching, watchedBy } from "#src/adapters/timings/watchedBy.ts";
import { LONG_WAIT_MS, longestSchema } from "#src/recording/trouble/trouble.contract.ts";
import { ms } from "#tests/unit/recording/trouble/watch/bench.ts";
import { stepping } from "./given.ts";

/** What each command is watched by on Node (slice-033d, Designs 8, 12 and 13). */

const FOLDER = storeFolderSchema.parse("/store");
const REAL: Watching = { inTest: false, limitMs: null };
const LONGEST = longestSchema.parse({ is: "ms", ownMs: 15_000, holdMs: 2000, why: "the usual" });
const NONE = longestSchema.parse({ is: "none", holdMs: 2000, why: "it runs till it's stopped" });

const watched = (how: Watching) => watchedBy(timingOn(stepping()), UNNAMED, how);

describe("what a command is held to (slice-033d, Design 8)", () => {
  it("is its own limits, on a real store, whatever a test's variable says", () => {
    // Act
    const { trouble } = watched({ inTest: false, limitMs: ms(5) }).trouble;

    // Assert
    expect(trouble?.limits(LONGEST)).toStrictEqual({ longest: LONGEST, waitMs: LONG_WAIT_MS });
  });

  it("is the one limit a test gives in place of each, and none of its own time where it has none", () => {
    // Act
    const { trouble } = watched({ inTest: true, limitMs: ms(5) }).trouble;

    // Assert
    expect(trouble?.limits(LONGEST)).toStrictEqual({
      longest: { ...LONGEST, ownMs: 5, holdMs: 5 },
      waitMs: 5,
    });
    expect(trouble?.limits(NONE)).toStrictEqual({ longest: { ...NONE, holdMs: 5 }, waitMs: 5 });
  });

  it("is nothing on a test's store that gives none, whose reports can be read all the same", () => {
    // Act
    const { trouble } = watched({ inTest: true, limitMs: null });

    // Assert
    expect(trouble).toStrictEqual({ troubleReports: nodeReports });
  });
});

describe("the locks, as they're told (slice-033d)", () => {
  it("come to the command's waits and holds, a hold by its note's since", async () => {
    // Arrange
    const { times, naming, trouble } = watched(REAL);
    const notes = naming.notesIn(FOLDER);

    // Act
    const looked = await notes.who("folder");
    const from = trouble.trouble?.waitingFrom();
    times.waited(waitUnseen("folder", ms(1)));
    await notes.had("folder", naming.me());
    times.held("folder", ms(1));

    // Assert
    expect(looked).toBeNull();
    expect(from).toBeGreaterThan(0);
    expect(trouble.trouble?.waitingFrom()).toBeNull();
    expect(trouble.trouble?.since()).toMatchObject({
      waits: [{ wait: { lock: "folder", waitedMs: 1 }, refused: false }],
      holds: [{ lock: "folder", since: UNNAMED.me().since }],
      steps: [],
    });
  });

  it("have every hold there's been, whoever has asked before", () => {
    // Arrange
    const { times, trouble, seen } = watched(REAL);
    times.held("folder", ms(2));
    trouble.trouble?.since();
    times.held("sqlite", ms(3));

    // Act, Assert
    expect(seen.holds().map(({ lock }) => lock)).toStrictEqual(["folder", "sqlite"]);
  });
});

describe("a lock refused (slice-033d, cl-rp1/799#7)", () => {
  it("is waited for no longer, though who had it is looked at after", async () => {
    // Arrange
    const { times, naming, trouble } = watched(REAL);
    const refused = async () => {
      await naming.notesIn(FOLDER).who("sqlite");
      const wait = waitUnseen("sqlite", ms(1));
      times.waited(wait);
      times.refused("sqlite");
      return notHad(FOLDER, lockWaitMsSchema.parse(1), wait);
    };

    // Act
    const run = namedOnce({ clock: realClock, times, naming, part: unparted }, refused);

    // Assert
    await expect(run).rejects.toThrow(StoreLocked);
    expect(trouble.trouble?.waitingFrom()).toBeNull();
  });
});

describe("what the process has had of the computer (slice-033d3)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is Node's count of it, in milliseconds and megabytes", () => {
    // Arrange
    const { trouble } = watched(REAL).trouble;
    const usage = {
      ...process.resourceUsage(),
      userCPUTime: 2_000_000,
      systemCPUTime: 500_000,
      maxRSS: 204_800,
      majorPageFault: 3,
    };
    vi.spyOn(process, "resourceUsage").mockReturnValue(usage);

    // Act
    const now = trouble?.counters();

    // Assert
    expect(now).toStrictEqual({ processorMs: 2500, mostMemoryMb: 200, waitsForMemory: 3 });
  });
});

describe("the computer and the timer (slice-033d)", () => {
  it("has its load and cores, who this is, and the time for people", () => {
    // Act
    const { trouble } = watched(REAL).trouble;

    // Assert
    expect(trouble?.computer().cores).toBeGreaterThan(0);
    expect(trouble?.computer().load).toBeGreaterThanOrEqual(0);
    expect(trouble?.me).toStrictEqual({ process: 1, clanker: null });
    expect(trouble?.now()).toMatch(/^\d{4}-\d\d-\d\dT.*Z$/u);
  });

  it("goes off after its time, once, and never where it's stopped", async () => {
    // Arrange
    const { trouble } = watched(REAL).trouble;
    const [goes, stopped] = [vi.fn<() => void>(), vi.fn<() => void>()];

    // Act
    trouble?.after(ms(1), stopped)();
    trouble?.after(ms(1), goes);

    // Assert
    await vi.waitFor(() => {
      expect(goes).toHaveBeenCalledTimes(1);
    });
    expect(stopped).not.toHaveBeenCalled();
  });
});

describe("a timer that's set (slice-033d, Design 7)", () => {
  it("never keeps the process alive", () => {
    // Arrange
    const { trouble } = watched(REAL).trouble;
    const before = process.getActiveResourcesInfo();

    // Act
    const stop = trouble?.after(ms(60_000), vi.fn<() => void>());
    const during = process.getActiveResourcesInfo();
    stop?.();

    // Assert
    expect(during).toStrictEqual(before);
  });
});

describe("the last line (slice-033d, Design 6)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is said on stderr as the process ends, and not before", () => {
    // Arrange
    const once = vi.spyOn(process, "once").mockReturnValue(process);
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const { trouble } = watched(REAL).trouble;

    // Act
    trouble?.sayLast(shownWords("dalbo: trouble: label"));
    const before = write.mock.calls.length;
    const [[event, ends] = []] = once.mock.calls;
    ends?.();

    // Assert
    expect([before, event]).toStrictEqual([0, "exit"]);
    expect(write.mock.calls).toStrictEqual([["dalbo: trouble: label\n"]]);
  });
});
