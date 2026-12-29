import { describe, expect, it } from "vitest";
import {
  begins,
  checkEnded,
  ended,
  runBegan,
  runEnded,
  stageBegan,
  stageEnded,
} from "#tests/helpers/across/checks/checksTold.ts";
import {
  type Computer,
  PROCESS,
  report,
  runsTyped,
} from "#tests/helpers/across/checks/runsTyped.ts";

/** How a run ended, as `dalbo runs` says it, where the log has its end and where it hasn't (slice-003a4, Designs 3 to 5). */

const WHOLE = [begins({}), stageBegan({}), checkEnded({}), stageEnded({}), ended(true)];
const WELL = `{"exited":0,"treeMoved":false}`;
const BEGUN = [runBegan({})];

/** The last column of the one run there is. */
const endOf = async (computer: Computer) => {
  const { lines } = await runsTyped([], computer);
  return lines[1]?.slice("8QmTq0aXb1cD2eF3gH4iJw  cl-vk7  review  45c323c3  12-28 02:14  ".length);
};

describe("a run whose end is in the log", () => {
  it.each([
    { said: "passed in part, 11 m", end: runEnded({ how: { is: "passed", partial: true } }) },
    { said: "passed, files moved as it ran, 11 m", end: runEnded({ treeMoved: true }) },
    {
      said: "not a pass: it did, 11 m",
      end: runEnded({ how: { is: "disagrees", why: "it did" } }),
    },
    {
      said: "failed, 11 m",
      end: runEnded({ how: { is: "failed", stage: null, failed: [] }, exited: 1 }),
    },
    { said: "passed, 1 h 16 m", end: runEnded({ at: "2026-12-28T03:30:00.000Z" }) },
    { said: "passed, 0 s", end: runEnded({ at: "2026-12-28T02:00:00.000Z" }) },
  ])("is said as $said", async ({ said, end }) => {
    // Act, Assert
    await expect(endOf({ runs: [runBegan({}), end] })).resolves.toBe(said);
  });

  it.each([
    { said: "passed, files not committed, 11 m", began: runBegan({ filesUncommitted: true }) },
    {
      said: "passed, from the cache, and this step asks for a fresh run, 11 m",
      began: runBegan({ cache: "not-for-this-step" }),
    },
  ])("is said as $said", async ({ said, began }) => {
    // Act, Assert
    await expect(endOf({ runs: [began, runEnded({})] })).resolves.toBe(said);
  });
});

describe("a run whose end isn't in the log", () => {
  it.each([
    { said: "running", running: [PROCESS] },
    { said: "never ended", running: [] },
  ])("is $said, by its process", async ({ said, running }) => {
    // Act, Assert
    await expect(endOf({ runs: BEGUN, reports: report(null, []), running })).resolves.toBe(said);
  });

  it("never ended, where it began before the computer was last started, whatever has its number", async () => {
    // Arrange
    const runs = [runBegan({ at: "2026-12-26T23:59:00.000Z" })];

    // Act, Assert
    await expect(endOf({ runs, reports: report(null, []), running: [PROCESS] })).resolves.toBe(
      "never ended",
    );
  });
});

describe("a run whose end is in its report alone", () => {
  it("is as its report has it, and said not to be recorded", async () => {
    // Act, Assert
    await expect(endOf({ runs: BEGUN, reports: report(WELL, WHOLE) })).resolves.toBe(
      "passed, end not recorded",
    );
    await expect(endOf({ runs: BEGUN, reports: report(WELL, []) })).resolves.toBe(
      "not a pass: it didn't say, first and once, what it runs, end not recorded",
    );
  });

  it("isn't said to be unrecorded while its process is there, about to record it", async () => {
    // Act, Assert
    await expect(
      endOf({ runs: BEGUN, reports: report(WELL, WHOLE), running: [PROCESS] }),
    ).resolves.toBe("passed");
  });

  it("never ended, where its report's end is half written", async () => {
    // Act, Assert
    await expect(endOf({ runs: BEGUN, reports: report(`{"exi`, WHOLE) })).resolves.toBe(
      "never ended",
    );
  });
});

describe("a run nobody here can say the end of", () => {
  it.each([
    { why: "its report is gone", computer: { runs: BEGUN } },
    {
      why: "it was on another computer",
      computer: { runs: BEGUN, reports: report(null, []), machine: "another" },
    },
  ])("has no end recorded, where $why", async ({ computer }) => {
    // Act, Assert
    await expect(endOf(computer)).resolves.toBe("no end recorded");
  });
});
