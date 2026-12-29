import { type ShownWords, shownWords } from "dalbo-brands";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type FileEnded, saidOnStdout, sayingWhatWaits } from "#src/expected/atTheRunsEnd.ts";

/** What a run says at its end of its tests of what isn't built, the run stood in (src/expected/atTheRunsEnd.ts; slice-041, Design 7). */

type Ended =
  ReturnType<FileEnded["children"]["allTests"]> extends Iterable<infer One> ? One : never;
/** What's on a test's own `meta`: the mark, and whatever else a package puts there. */
type Meta = ReturnType<Ended["meta"]> & {
  readonly letBy?: Ended["fullName"];
  readonly another?: Ended["fullName"];
};
const LET_BY = { letBy: "item-404" };
/** A tagged test that ran and was let by, but for what's given. */
const ended = (
  state: ReturnType<Ended["result"]>["state"],
  given: Partial<Pick<Ended, "fullName" | "tags" | "options">>,
  meta: Meta,
): Ended => ({
  fullName: "a row",
  tags: ["slice:041", "not-built:item-404"],
  options: { mode: "run" },
  ...given,
  result: () => ({ state }),
  meta: () => meta,
});

const saidOf = (...files: readonly (readonly Ended[])[]) => {
  const said: ShownWords[] = [];
  const refused: ShownWords[] = [];
  const { onTestRunEnd } = sayingWhatWaits(
    (words) => {
      said.push(words);
    },
    (words) => {
      refused.push(words);
    },
  );
  onTestRunEnd(files.map((tests) => ({ children: { allTests: () => tests } })));
  return { said, refused };
};

describe("what a run's end says of what isn't built yet", () => {
  it("counts those let by over every file, by what they wait for", () => {
    // Arrange
    const other = ended("skipped", { tags: ["not-built:item-405"] }, { letBy: "item-405" });

    // Act
    const { said, refused } = saidOf(
      [ended("skipped", {}, LET_BY), other],
      [ended("skipped", {}, { ...LET_BY, another: "package's own" })],
    );

    // Assert
    expect(said).toStrictEqual([
      "not built yet, and failing for that: 2 for item-404, 1 for item-405",
    ]);
    expect(refused).toStrictEqual([]);
  });

  it("refuses the run by each that passed or skipped itself, named, and says no count", () => {
    // Act
    const { said, refused } = saidOf([
      ended("passed", { fullName: "one that passed" }, {}),
      ended("skipped", { fullName: "one that skipped itself" }, {}),
    ]);

    // Assert
    expect(said).toStrictEqual([]);
    expect(refused).toHaveLength(1);
    expect(String(refused[0]).split("\n").slice(1, -1)).toStrictEqual([
      "  one that passed: not-built:item-404: it passes now: take the tag off",
      "  one that skipped itself: not-built:item-404: it skipped itself, so nobody knows whether it's built",
    ]);
  });
});

describe("a test that a run's end has nothing to say of", () => {
  it.each<readonly [name: Ended["fullName"], test: Ended]>([
    ["that failed", ended("failed", {}, {})],
    ["with no such tag", ended("passed", { tags: ["slice:041"] }, {})],
    [
      "whose tag names nothing that could bring it",
      ended("passed", { tags: ["not-built:soon"] }, {}),
    ],
    ["left out by the run", ended("skipped", { options: { mode: "skip" } }, {})],
    ["still to do", ended("skipped", { options: { mode: "todo" } }, {})],
    ["that a stopped run never came to", ended("pending", {}, {})],
  ])("is one %s", (_name, test) => {
    // Act
    const { said, refused } = saidOf([test]);

    // Assert
    expect([said, refused]).toStrictEqual([[], []]);
  });
});

describe("the line itself", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("goes on the run's own stdout", () => {
    // Arrange
    const written = vi.spyOn(process.stdout, "write").mockReturnValue(true);

    // Act
    saidOnStdout(shownWords("why"));

    // Assert
    expect(written.mock.calls).toStrictEqual([["why\n"]]);
  });
});
