import type { ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { type FileFinished, judgingSkips } from "#src/expected/skipsAtTheEnd.ts";
import { forEveryRun } from "#src/expected/skipsItself.ts";

/** What a run's end makes of each test Vitest gives it, the run stood in (src/expected/skipsAtTheEnd.ts; slice-040b). */

type Finished =
  ReturnType<FileFinished["children"]["allTests"]> extends Iterable<infer One> ? One : never;
type Over = Finished["parent"];
type Tags = Finished["tags"];
const FILE: Over = { errors: () => [] };
const FAILED: Over = { errors: () => [{ message: "the hook" }] };
const BLOCKED = "blocked-by:slice-002e";
const DAILY = "test-phase:daily+";

const finished = (
  mode: Finished["options"]["mode"],
  state: ReturnType<Finished["result"]>["state"],
  given?: Partial<Pick<Finished, "tags" | "parent">>,
): Finished => ({
  fullName: "a",
  tags: [],
  parent: FILE,
  ...given,
  options: { mode },
  result: () => ({ state }),
});

type Run = Partial<{
  readonly project: Finished["fullName"];
  readonly how: Parameters<ReturnType<typeof judgingSkips>["onTestRunEnd"]>[2];
}>;
const saidIn = (run: Run, tests: readonly Finished[]) => {
  const [said, refused] = [new Set<ShownWords>(), new Set<ShownWords>()];
  const { onInit, onTestRunStart, onTestRunEnd } = judgingSkips(
    forEveryRun,
    (words) => {
      said.add(words);
    },
    (words) => {
      refused.add(words);
    },
  );
  onInit({ config: {} });
  onTestRunStart([]);
  onTestRunEnd(
    [
      {
        relativeModuleId: "a.test.ts",
        children: { allTests: () => tests },
        project: {
          name: run.project ?? "unit",
          config: { tags: [BLOCKED, DAILY].map((name) => ({ name, skip: true })) },
        },
      },
    ],
    [],
    run.how ?? "passed",
  );
  return { said: [...said], refused: [...refused] };
};
const saidOf = (tests: readonly Finished[]) => saidIn({}, tests);

describe("a test at a run's end", () => {
  it("is refused where it skipped itself, under a heading that says what to do", () => {
    // Act
    const { said, refused } = saidOf([finished("run", "skipped")]);

    // Assert
    expect(said).toStrictEqual([]);
    expect(refused).toStrictEqual([
      [
        "A test is expected to pass, and a skip is written beside it, where its setup is (slice-040b):",
        "  unit: a.test.ts > a: it skipped itself, and nothing beside it says so",
        "",
      ].join("\n"),
    ]);
  });

  it.each<readonly [name: Finished["fullName"], tags: Tags]>([
    ["one tag", [BLOCKED]],
    ["another run's too, written first", [DAILY, BLOCKED]],
    ["one that the run doesn't skip, written first", ["slice:040", BLOCKED]],
  ])("is counted once by its deliberate tag, with %s", (_name, tags) => {
    // Act
    const { said, refused } = saidOf([finished("skip", "skipped", { tags })]);

    // Assert
    expect(said).toStrictEqual([`skipped, as written beside them: 1 by ${BLOCKED}`]);
    expect(refused).toStrictEqual([]);
  });
});

describe("a test that a run's end has nothing to say of", () => {
  it.each<readonly [name: Finished["fullName"], test: Finished]>([
    ["passed", finished("run", "passed")],
    ["failed", finished("run", "failed")],
    ["was never come to, the run stopped", finished("run", "pending")],
    ["has a describe whose hook failed", finished("run", "skipped", { parent: FAILED })],
    [
      "has a file whose hook failed, over its describe",
      finished("run", "skipped", { parent: { ...FILE, parent: FAILED } }),
    ],
    ["waits for what isn't built", finished("run", "skipped", { tags: ["not-built:item-404"] })],
    ["is written off, which another reporter judges", finished("skip", "skipped")],
    ["is still to do", finished("todo", "skipped")],
    ["has a word for a tag that's none of ours", finished("skip", "skipped", { tags: ["slow"] })],
  ])("is one that %s", (_name, test) => {
    // Act, Assert
    expect(saidOf([test])).toStrictEqual({ said: [], refused: [] });
  });
});

describe("a run whose project has no name", () => {
  it.each(["", "0"])("is refused by its file, called %j, and nothing else is said", (project) => {
    // Act, Assert
    expect(
      saidIn({ project }, [finished("run", "passed"), finished("run", "skipped")]),
    ).toStrictEqual({
      said: [],
      refused: [
        [
          "A test project has a name, so a run can say whose each test is (slice-040b):",
          "  a.test.ts: its project has no name: give its config one",
          "",
        ].join("\n"),
      ],
    });
  });

  it("isn't one whose name has a digit in it", () => {
    // Act, Assert
    expect(saidIn({ project: "on-3-stores" }, [finished("run", "passed")])).toStrictEqual({
      said: [],
      refused: [],
    });
  });
});

describe("a run that was stopped", () => {
  it("says nothing of what's skipped in it, by itself or by a tag", () => {
    // Arrange
    const skipped = [finished("run", "skipped"), finished("skip", "skipped", { tags: [BLOCKED] })];

    // Act, Assert
    expect(saidIn({ how: "interrupted" }, skipped)).toStrictEqual({ said: [], refused: [] });
  });
});
