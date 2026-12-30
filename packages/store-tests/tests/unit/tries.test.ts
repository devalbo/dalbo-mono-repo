import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { inTurn, isDoneIn, triesIn, triesOf } from "#tests/helpers/owed/tries.ts";
import type { StepWord } from "#tests/helpers/owed/words.ts";

/** How often what meets by chance is tried, a few in a row of an outline (slice-062d, Design 8). */

type Run = Parameters<typeof triesIn>[0];

describe("the tries a row names", () => {
  it.each([
    ["1", [1]],
    ["2 to 6", [2, 3, 4, 5, 6]],
    ["31 to 31", [31]],
  ])("%s", (words, tries) => {
    // Assert
    expect(triesOf(words)).toStrictEqual(tries);
  });

  it.each<StepWord>(["6 to 2", "0", "0 to 3", "some", ""])("refuses %j", (words) => {
    // Assert
    expect(() => triesOf(words)).toThrow(/./u);
  });
});

describe("a run", () => {
  it.each<readonly [Run, StepWord]>([
    ["quick", "1"],
    ["check", "1"],
    ["whole", "11"],
    ["daily", "31"],
  ])("that's %s does %s", (run, many) => {
    // Assert
    expect(String(triesIn(run))).toBe(many);
  });

  it.each<readonly [StepWord, readonly Run[]]>([
    ["1", ["quick", "check", "whole", "daily"]],
    ["7 to 11", ["whole", "daily"]],
    ["12 to 16", ["daily"]],
    ["32 to 36", []],
  ])("does the tries %s in %j alone", (words, runs) => {
    // Arrange
    const every: readonly Run[] = ["quick", "check", "whole", "daily"];

    // Act
    const doing = every.filter((run) => isDoneIn(triesOf(words), run));

    // Assert
    expect(doing).toStrictEqual(runs);
  });

  it("refuses a row that it would end inside", () => {
    // Assert
    expect(() => isDoneIn(triesOf("7 to 16"), "whole")).toThrow(
      "a whole run does 11 tries, which ends inside a row's",
    );
  });
});

/** A row's outline and store, `04a`, and its last column, the tries. */
const ROW = /\| STORE-(?<of>\d+[a-z])\d* +\|.*\| (?<tries>\d+(?: to \d+)?) +\|$/gmu;

const FEATURES = join(import.meta.dirname, "..", "features");
const rowsThere = () =>
  globSync("*.feature", { cwd: FEATURES })
    .flatMap((file) => [...readFileSync(join(FEATURES, file), "utf8").matchAll(ROW)])
    .map(({ groups }) => {
      const { of = "", tries = "" } = groups ?? {};
      return { of, tries: triesOf(tries) };
    })
    // By their outlines' numbers: which file is read first is the disk's to say.
    .toSorted((one, other) => one.of.localeCompare(other.of));

describe("the rows of each store in an outline that's tried more often", () => {
  it("have every try of a daily between them, once, and no row that a run ends inside", () => {
    // Arrange
    const rows = rowsThere();

    // Act
    const byStore = Map.groupBy(rows, ({ of }) => of);
    const tried = [...byStore].map(([of, its]) => [of, its.flatMap(({ tries }) => tries)]);
    const inAWhole = rows.filter(({ tries }) => isDoneIn(tries, "whole"));

    // Assert
    const each = ["01a", "01b", "01c", "04a", "04b", "04c", "05a", "05b", "05c"];
    const together = ["36a", "36b", "36c", "36d"];
    const every = Array.from({ length: 31 }, (_, at) => at + 1);
    expect(tried).toStrictEqual([...each, ...together].map((of) => [of, every]));
    expect(inAWhole.flatMap(({ tries }) => tries)).toHaveLength(11 * tried.length);
  });
});

describe("done in turn", () => {
  it("each begins once the one before it is over", async () => {
    // Arrange
    const seen = new Set<StepWord>();

    // Act
    const came = await inTurn(["a", "b"], async (one) => {
      seen.add(`${one} begun`);
      await Promise.resolve();
      seen.add(`${one} over`);
      return one;
    });

    // Assert
    expect(came).toStrictEqual(["a", "b"]);
    expect([...seen]).toStrictEqual(["a begun", "a over", "b begun", "b over"]);
  });
});
