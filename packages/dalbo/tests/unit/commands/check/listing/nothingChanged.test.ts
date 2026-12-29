import { type runIdSchema, timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { exitedSchema, type RunLogged } from "#src/commands/check/dalboCheck.contract.ts";
import { recorderOf } from "#src/commands/check/running/recorded.ts";
import { answerSaid, cameSaid } from "#src/commands/check/running/cameSaid.ts";
import {
  begins,
  passedOf,
  runBegan,
  runStart,
  unchanged,
} from "#tests/helpers/across/checks/checksTold.ts";
import { logsInMemory, RESULTS_LOG, TAKES_ALL } from "#tests/helpers/across/checks/logsInMemory.ts";
import { PROCESS, report, runsTyped } from "#tests/helpers/across/checks/runsTyped.ts";

/** A run that had nothing to run, and the one it stands on (slice-003a4, amendment 1). */

const PASS = "k3PdTq0aXb1cD2eF3gH4iJ";
const NEWER = "f0WdTq0aXb1cD2eF3gH4iJ";
const NOW = timestampSchema.parse("2026-12-28T19:00:00.000Z");
const END = { exited: exitedSchema.parse(0), treeMoved: false };
const EARLIER = "2026-12-28T01:11:00.000Z";
const LATER = "2026-12-28T01:50:00.000Z";
const NONE = "nothing has changed since 98f885d4, and this computer has no run of it that passed";
const STANDS = `nothing has changed since 98f885d4, which passed before main: run ${PASS}, cl-ops1, 12-28 01:11`;

const THE_PASS = passedOf(PASS, { who: "cl-ops1", at: EARLIER }, {});

/** What's said of a run that found nothing changed, with `had` in the log before it, and the log's last line. */
const answered = async (had: readonly RunLogged[]) => {
  const logs = logsInMemory(TAKES_ALL);
  for (const line of had) await logs.addRun(line);
  const recorder = recorderOf(logs, runStart(), () => NOW);
  await recorder.told(unchanged());
  const over = await recorder.ended(END);
  const { lines } = await logs.runs();
  const came = { ...over, exited: END.exited };
  return { said: [answerSaid(came), ...cameSaid(came)], last: lines.at(-1), lines };
};

describe("a run with nothing changed", () => {
  it("names the run that passed of the commit it's the same as, and is kept so", async () => {
    // Act
    const { said, last, lines } = await answered(THE_PASS);

    // Assert
    expect(said).toStrictEqual([STANDS]);
    expect(last).toMatchObject({ is: "ended", how: { is: "nothing-changed", standsOn: PASS } });
    expect(lines.at(-2)).toMatchObject({ is: "began", leftOut: null, cache: null });
  });

  it("names the newest of two", async () => {
    // Act
    const { last } = await answered([...passedOf(NEWER, { at: LATER }, {}), ...THE_PASS]);

    // Assert
    expect(last).toMatchObject({ how: { standsOn: NEWER } });
  });

  it("says so where the log has none", async () => {
    // Act
    const { said, last } = await answered([]);

    // Assert
    expect(said).toStrictEqual([NONE]);
    expect(last).toMatchObject({ how: { is: "nothing-changed", standsOn: null } });
  });
});

interface NoPass {
  readonly of: Parameters<typeof runIdSchema.parse>[0];
  readonly began?: Parameters<typeof passedOf>[1];
  readonly end?: Parameters<typeof passedOf>[2];
}
/** Each newer than the pass, and none of them its commit's. */
const NO_PASSES: readonly NoPass[] = [
  { of: "one that failed", end: { how: { is: "failed", stage: null, failed: [] }, exited: 1 } },
  { of: "one that ran a part", end: { how: { is: "passed", partial: true } } },
  { of: "another commit's", began: { commit: runStart().commit } },
  { of: "one over files not committed", began: { filesUncommitted: true } },
  { of: "one before no step", began: { before: null } },
  { of: "one from a cache its step can't use", began: { cache: "not-for-this-step" } },
];

describe("a run that's no pass of the commit", () => {
  it.each(NO_PASSES)("isn't stood on, and an older pass is: $of", async (each) => {
    // Arrange
    const newer = passedOf(NEWER, { at: LATER, ...each.began }, { ...each.end });

    // Act
    const { said } = await answered([...THE_PASS, ...newer]);

    // Assert
    expect(said).toStrictEqual([STANDS]);
  });
});

describe("one after another with nothing changed", () => {
  it("each stands on the run that really passed", async () => {
    // Arrange
    const { lines } = await answered(THE_PASS);

    // Act
    const { said } = await answered(lines);

    // Assert
    expect(said).toStrictEqual([STANDS]);
  });
});

const unread = () => Promise.reject(new Error("EACCES"));

describe("a log that can't be read as the run ends", () => {
  it("costs which run it stands on, and nothing else", async () => {
    // Arrange
    const logs = logsInMemory({ full: { log: RESULTS_LOG, from: 0 } });
    const recorder = recorderOf({ ...logs, runs: unread }, runStart(), () => NOW);

    // Act
    await recorder.told(unchanged());
    const { how, not } = await recorder.ended(END);

    // Assert
    expect(how).toStrictEqual({ ...unchanged(), standsOn: null });
    expect(not).toStrictEqual([]);
  });
});

describe("a run with nothing changed, looked back at", () => {
  it("is listed with the run it stands on, and says there was nothing to leave out", async () => {
    // Arrange
    const { lines: runs } = await answered(THE_PASS);

    // Act
    const list = await runsTyped([], { runs });
    const one = await runsTyped([runStart().run], { runs });

    // Assert
    expect(list.lines[1]).toContain(STANDS);
    expect(one.lines).toContain("left out  nothing: there was nothing to run");
  });

  it("is as its report has it, where its end isn't in the log", async () => {
    // Arrange
    const runs = [...THE_PASS, runBegan({ leftOut: null, cache: null })];
    const reports = report(`{"exited":0,"treeMoved":false}`, [unchanged()]);

    // Act
    const ended = await runsTyped([], { runs, reports });
    const ending = await runsTyped([], { runs, reports, running: [PROCESS] });

    // Assert
    expect(ended.lines[1]).toContain(`${STANDS}, end not recorded`);
    expect(ending.lines[1]?.endsWith(STANDS)).toBe(true);
  });

  it("isn't said of a run that told more", async () => {
    // Arrange
    const runs = [runBegan({})];
    const reports = report(`{"exited":0,"treeMoved":false}`, [begins({}), unchanged()]);

    // Act
    const { lines } = await runsTyped([], { runs, reports });

    // Assert
    expect(lines[1]).toContain("not a pass: it said that nothing had changed, and more than that");
  });
});
