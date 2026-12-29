import { describe, expect, it } from "vitest";
import { toldTogether } from "#src/scenarioTimes/told/toldTogether.ts";
import { landing, landingWith, NONE, timed } from "#tests/unit/scenarioTimes/timedScene.ts";

/** What's said of a run: where its time went, the longest first (slice-031i, Design 6). */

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
  it("is shared out by stretch and by part, the longest first, what took none left out", () => {
    // Arrange
    const settingUp = { ...NONE, ms: 3000, starting: 2000, inStores: 1000, starts: 2 };
    const tested = { ...NONE, ms: 1000, starting: 1000, starts: 1 };

    // Act
    const lines = toldTogether(landing(timed("A", { settingUp, tested })));

    // Assert
    expect(lines.slice(0, 10)).toStrictEqual([
      "scenarios: 1, 4.0 s in all",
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

  it("is no more than its first two lines where nothing ran", () => {
    // Act
    const lines = toldTogether(landing());

    // Assert
    expect(lines).toHaveLength(2);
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
      "     6.0 s  75%  docs/dalbo/features/tx.feature, 1",
      "     2.0 s  25%  docs/dalbo/features/start.feature, 2",
    ]);
    expect(under(lines, "by set of stores:")).toStrictEqual([
      "     6.0 s  75%  scenarios-on-sqlite-store, 1",
      "     2.0 s  25%  scenarios-on-evolu-store, 2",
    ]);
  });
});

describe("the longest scenarios", () => {
  it("are twenty at most, one that holds a dalbo on purpose not among them", () => {
    // Arrange
    const many = Array.from({ length: 21 }, (_one, at) => timed(`S${at}`, took(1000 * (at + 1))));
    const held = timed("HELD", { ...took(90_000), heldOnPurpose: true });

    // Act
    const lines = toldTogether(landing(...many, held));

    // Assert
    const longest = under(lines, "the longest, but 1 that hold a dalbo on purpose:");
    expect(longest).toHaveLength(20);
    expect(longest[0]).toBe(
      "    21.0 s  docs/dalbo/features/start.feature: S20, scenarios-on-evolu-store, programs started: 0",
    );
  });

  it.each([
    [100, "started: 0"],
    [101, "started: 0; 0.1 s of it not told"],
  ])("say what's not told past a tenth: %i ms of a second", (notTold, end) => {
    // Act
    const lines = toldTogether(landing(timed("A", { tested: { ...NONE, ms: 1000, notTold } })));

    // Assert
    expect(lines.at(-1)?.endsWith(end)).toBe(true);
  });
});

describe("a scenario on more than one set of stores", () => {
  it("is said with how much longer it takes on one than another, the furthest apart first", () => {
    // Act
    const lines = toldTogether(
      landing(
        timed("A", took(2000)),
        timed("A", { ...took(1500), ...ON_SQLITE }),
        timed("B", took(1000)),
        timed("B", { ...took(4000), ...ON_SQLITE }),
        timed("ONE", took(9000)),
      ),
    );

    // Assert
    expect(under(lines, "furthest apart by set of stores:")).toStrictEqual([
      "     3.0 s  docs/dalbo/features/start.feature: B: longer on scenarios-on-sqlite-store than on scenarios-on-evolu-store",
      "     0.5 s  docs/dalbo/features/start.feature: A: longer on scenarios-on-evolu-store than on scenarios-on-sqlite-store",
    ]);
  });
});

describe("each command and step of a run", () => {
  it("are said the longest first, a command with how much of it was setting up", () => {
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
    expect(under(lines, "by step, the longest:")).toStrictEqual([
      '    31.0 s  a slice named "…", 40 times',
    ]);
  });

  it("are the twenty longest steps at most", () => {
    // Arrange
    const steps = Array.from({ length: 21 }, (_one, at) => ({ step: `s${at}`, times: 1, ms: 100 }));

    // Act
    const lines = toldTogether(landingWith({ steps }));

    // Assert
    expect(under(lines, "by step, the longest:")).toHaveLength(20);
  });
});
