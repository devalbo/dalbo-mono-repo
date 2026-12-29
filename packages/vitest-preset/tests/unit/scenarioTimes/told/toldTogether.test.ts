import { describe, expect, it } from "vitest";
import { toldTogether } from "#src/scenarioTimes/told/toldTogether.ts";
import { landing, landingWith, NONE, timed } from "#tests/unit/scenarioTimes/timedScene.ts";

/** What's said of a run: where its time went (slice-031i, Design 6). */

const ON_SQLITE = { ranIn: "scenarios-on-sqlite-store" };
const took = (ms: typeof NONE.ms) => ({ tested: { ...NONE, ms, ownWork: ms } });
type Words = Parameters<typeof timed>[0];
/** The lines under a title, till the next. */
const under = (lines: ReturnType<typeof toldTogether>, title: Words) => {
  const from = lines.map(String).indexOf(title) + 1;
  const to = lines.findIndex((line, at) => at >= from && line === "");
  return lines.slice(from, to === -1 ? undefined : to);
};

describe("a run's time", () => {
  it("is shared out by stretch and by part, what took none left out", () => {
    // Arrange
    const settingUp = {
      ...NONE,
      ms: 3000,
      starting: 2000,
      inStores: 1000,
      starts: 2,
      hadCore: 1500,
    };
    const tested = { ...NONE, ms: 1000, starting: 1000, starts: 1, wantedCore: 300 };

    // Act
    const lines = toldTogether(landing(timed("A", { settingUp, tested })));

    // Assert
    expect(lines.slice(0, 12)).toStrictEqual([
      "scenarios: 1, 4.0 s in all",
      "hold a dalbo on purpose: 0; more than a tenth not told: 0",
      "programs started: 3; once started, they had a core for 1.5 s, and wanted one for 0.3 s",
      "and loading the features and their steps, 4.2 s, in none of them",
      "",
      "by stretch:",
      "     3.0 s  75%  setting up",
      "     1.0 s  25%  what's tested",
      "",
      "by part:",
      "     3.0 s  75%  starting: Node, and our code loaded",
      "     1.0 s  25%  in the stores",
    ]);
  });

  it("is no more than its first four lines where nothing ran", () => {
    // Act
    const lines = toldTogether(landing());

    // Assert
    expect(lines).toHaveLength(4);
  });
});

describe("the scenarios of one feature, or of one set of stores", () => {
  it("are said together, with how many there are", () => {
    // Arrange
    const other = { ...took(6000), ...ON_SQLITE, feature: "docs/dalbo/features/tx.feature" };

    // Act
    const lines = toldTogether(
      landing(timed("A", took(1000)), timed("B", took(1000)), timed("T", other)),
    );

    // Assert
    expect(under(lines, "by feature:")).toStrictEqual([
      "     2.0 s  25%  docs/dalbo/features/start.feature, 2",
      "     6.0 s  75%  docs/dalbo/features/tx.feature, 1",
    ]);
    expect(under(lines, "by set of stores:")).toStrictEqual([
      "     2.0 s  25%  scenarios-on-evolu-store, 2",
      "     6.0 s  75%  scenarios-on-sqlite-store, 1",
    ]);
  });
});

describe("how far a run's times can be gone by", () => {
  it.each([
    [100, "hold a dalbo on purpose: 1; more than a tenth not told: 0"],
    [101, "hold a dalbo on purpose: 1; more than a tenth not told: 1"],
  ])("is said by how many hold a dalbo, and have %i ms of a second not told", (notTold, says) => {
    // Arrange
    const held = timed("HELD", { ...took(1000), heldOnPurpose: true });

    // Act
    const lines = toldTogether(
      landing(held, timed("A", { tested: { ...NONE, ms: 1000, notTold } })),
    );

    // Assert
    expect(lines[1]).toBe(says);
  });
});

describe("each command and step of a run", () => {
  it("are said, a command with how much of it was setting up", () => {
    // Arrange
    const times = landingWith({
      commands: [
        {
          command: "init",
          times: 2100,
          ms: 1_900_000,
          inSettingUp: { times: 2000, ms: 1_800_000 },
        },
      ],
      steps: [{ step: 'a slice named "…"', times: 40, ms: 31_000 }],
    });

    // Act
    const lines = toldTogether(times);

    // Assert
    expect(under(lines, "by dalbo's command, each run whole:")).toStrictEqual([
      "  1900.0 s  init, 2100 times; 1800.0 s of it setting up",
    ]);
    expect(under(lines, "by step:")).toStrictEqual(['    31.0 s  a slice named "…", 40 times']);
  });
});
