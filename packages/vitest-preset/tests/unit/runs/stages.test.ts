import { describe, expect, it } from "vitest";
import { z } from "zod";
import { devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import { checksOf } from "#src/daily/checksOf.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { checkTaskSchema, type StageEnd, type StagesOf } from "#src/runs/stages.contract.ts";
import { hasPassed, stagesOf, stagesSaid } from "#src/runs/stages.ts";

/** Which checks each stage of a check has, and what's said of how each ended (slice-047b). */

const namesOf = (...names: readonly z.input<typeof devCheckTypeSchema>[]) =>
  z.array(devCheckTypeSchema).parse(names);
const COMMANDS: readonly (readonly [Parameters<StagesOf>[0], ReturnType<typeof namesOf>])[] = [
  ["check", namesOf("coverage", "integration", "property", "scenarios")],
  ["check:all", namesOf("coverage", "integration", "property", "scenarios-whole")],
];

describe("a check's stages", () => {
  it.each(COMMANDS)(
    "has what runs dalbo in the tests of %s, and all else it runs in static",
    (command, tests) => {
      // Act
      const stages = stagesOf(command, []);

      // Assert
      const all = checksOf(checkCommandSchema.parse(command));
      expect(stages).toStrictEqual({
        static: all.filter((check) => !tests.includes(check)),
        tests,
      });
    },
  );
});

const PASSED: StageEnd = { is: "passed" };
const NOT_RUN: StageEnd = { is: "not-run", since: "static" };
const FORMAT = checkTaskSchema.parse("root:format");
const TYPES = checkTaskSchema.parse("dalbo:typecheck");
const SUITE = checkTaskSchema.parse("dalbo:integration");

describe("what a check says last", () => {
  it("says each stage passed, by the command's name", () => {
    // Act
    const said = stagesSaid("check:all", { static: PASSED, tests: PASSED });

    // Assert
    expect(said).toStrictEqual(["check:all: static: passed", "check:all: tests: passed"]);
  });

  it("names every check that failed, and why the tests weren't run", () => {
    // Arrange
    const failed: StageEnd = { is: "failed", tasks: [FORMAT, TYPES], theRest: "ran" };

    // Act
    const said = stagesSaid("check", { static: failed, tests: NOT_RUN });

    // Assert
    expect(said).toStrictEqual([
      "check: static: failed: root:format, dalbo:typecheck",
      "check: tests: not run, since static failed",
    ]);
  });

  it("says it stopped at the first, so what it names may not be all", () => {
    // Arrange
    const failed: StageEnd = { is: "failed", tasks: [SUITE], theRest: "stopped" };

    // Act
    const said = stagesSaid("check", { static: PASSED, tests: failed });

    // Assert
    expect(said[1]).toBe(
      "check: tests: failed: dalbo:integration; stopped there, so more may fail",
    );
  });

  it("doesn't say a check failed where none is named", () => {
    // Act
    const said = stagesSaid("check", { static: { is: "failed-unread" }, tests: NOT_RUN });

    // Assert
    expect(said).toStrictEqual([
      "check: static: didn't pass, and moon's report names no check that failed: it was stopped, ended early, or had no check to run",
      "check: tests: not run, since static didn't pass",
    ]);
  });
});

describe("a run narrowed to one stage", () => {
  it("says a stage with nothing of what was asked for wasn't run, and that's no failure", () => {
    // Arrange
    const ended: Parameters<typeof hasPassed>[0] = {
      static: PASSED,
      tests: { is: "not-asked" },
    };

    // Act
    const said = stagesSaid("check", ended);

    // Assert
    expect(said[1]).toBe("check: tests: not run: it has no check of what was asked for");
    expect(hasPassed(ended)).toBe(true);
    expect(hasPassed({ ...ended, static: NOT_RUN })).toBe(false);
  });
});
