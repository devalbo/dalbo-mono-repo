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

const saidIn = (project: Finished["fullName"], tests: readonly Finished[]) => {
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
  onTestRunEnd([
    {
      relativeModuleId: "a.test.ts",
      children: { allTests: () => tests },
      project: {
        name: project,
        config: { tags: [BLOCKED, DAILY].map((name) => ({ name, skip: true })) },
      },
    },
  ]);
  return { said: [...said], refused: [...refused] };
};
const saidOf = (tests: readonly Finished[]) => saidIn("unit", tests);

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

  it("is of a run called unnamed, where its config gives it no name", () => {
    // Act
    const { refused } = saidIn("", [finished("run", "skipped")]);

    // Assert
    expect(refused.join("\n")).toContain("  unnamed: a.test.ts > a: ");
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
