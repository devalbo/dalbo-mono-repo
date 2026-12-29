import { describe, expect, expectTypeOf, it } from "vitest";
import { CHECK_LIST } from "#src/daily/checkList.contract.ts";
import type { CheckRow } from "#src/daily/checkWords.contract.ts";
import { CHECK_ROWS, type CheckRows, checkRowsSchema } from "#src/daily/checksOf.ts";
import { OURS, rowsWith, saidOf, type Written } from "./asked.ts";

/** The rows of the one list, held to each other and to moon's files (slice-047a, Design 5 and 7). */

const ROW: CheckRow = {
  name: "planted",
  for: "what a case plants",
  underReview: "whole-repo",
  heldTo: "fixed-rule",
  runs: ["check", "check:all"],
};

/** A row that hasn't said when it runs. */
type Unsaid = Omit<CheckRow, "runs">;
type With<Runs> = Unsaid & { readonly runs: Runs };

describe("a row", () => {
  it("doesn't compile where it doesn't say when it runs: the typecheck holds these", () => {
    // Arrange
    const { runs: _runs, ...unsaid } = ROW;

    // Act
    const read = checkRowsSchema.safeParse([unsaid]);

    // Assert
    expect(read.success).toBe(false);
    expectTypeOf<With<readonly ["check"]>>().toExtend<CheckRow>();
    expectTypeOf<Unsaid>().not.toExtend<CheckRow>();
    expectTypeOf<With<readonly []>>().not.toExtend<CheckRow>();
  });

  it("doesn't compile where the daily's said without its kind, or a kind without the daily", () => {
    // Act
    const noKind = checkRowsSchema.safeParse([{ ...ROW, runs: ["daily"] }]);
    const noDaily = checkRowsSchema.safeParse([{ ...ROW, runs: ["check", { kind: "unit" }] }]);

    // Assert
    expect([noKind.success, noDaily.success]).toStrictEqual([false, false]);
    expectTypeOf<With<readonly [{ readonly daily: "unit" }]>>().toExtend<CheckRow>();
    expectTypeOf<With<readonly ["daily"]>>().not.toExtend<CheckRow>();
    expectTypeOf<With<readonly ["check", { readonly kind: "unit" }]>>().not.toExtend<CheckRow>();
  });

  it("that's in the list and in no moon file is found by its name", () => {
    // Act
    const said = saidOf(OURS, checkRowsSchema.parse([...CHECK_LIST, ROW]));

    // Assert
    expect(said).toStrictEqual(["no-task planted"]);
  });

  it("is found by its name where another has it too", () => {
    // Act
    const said = saidOf(OURS, checkRowsSchema.parse([...CHECK_LIST, CHECK_LIST[0]]));

    // Assert
    expect(said).toStrictEqual(["named-twice typecheck"]);
  });
});

describe("the daily's kinds", () => {
  it("are each in one row, and the two that have one are named", () => {
    // Act
    const said = saidOf(
      OURS,
      rowsWith("property", { runs: ["check", "check:all", { daily: "integration" }] }),
    );

    // Assert
    expect(said).toStrictEqual([
      "kind-not-in-one integration integration,property",
      "kind-not-in-one property ",
    ]);
  });
});

describe("DEVCHECK-04: what `check` and `check:all` run", () => {
  it.each<["check" | "check:all"]>([["check"], ["check:all"]])(
    "is told apart by a check in %s alone",
    (command) => {
      // Act
      const said = saidOf(OURS, rowsWith("sizes", { runs: [command, "quick"] }));

      // Assert
      expect(said).toStrictEqual([`in-one-alone ${command} sizes`]);
    },
  );
});

/** `rows`, but the ordinary scenarios' row as `few` has it. */
const withScenariosOf = (rows: CheckRows, few: CheckRows) =>
  rows.map((row) => few.find((one) => one.name === row.name && row.name === "scenarios") ?? row);
/** The tasks of one of moon's files, each with its text. */
const tasksIn = (text: Written) => (text.split(/^tasks:$/mu)[1] ?? "").split(/^ {2}(?=[\w-]+:$)/mu);

describe("DEVCHECK-04: the scenarios' two", () => {
  it("are wrong changed about", () => {
    // Arrange
    const whole = rowsWith("scenarios-whole", { runs: ["check", { daily: "scenarios" }] });
    const few = rowsWith("scenarios", { runs: ["check:all"] });

    // Act
    const said = saidOf(OURS, withScenariosOf(whole, few));

    // Assert
    expect(said).toStrictEqual([
      "wrong-scenarios check scenarios-whole",
      "wrong-scenarios check:all scenarios",
    ]);
  });

  it.each<[CheckRow["runs"], ReturnType<typeof saidOf>]>([
    [["quick"], ["wrong-scenarios check null"]],
    [["check", "check:all"], ["wrong-scenarios check:all scenarios"]],
  ])("are wrong with the ordinary ones run by %j", (runs, wrong) => {
    // Act
    const said = saidOf(OURS, rowsWith("scenarios", { runs }));

    // Assert
    expect(said).toStrictEqual(wrong);
  });

  it("are wrong with the whole ones in no `check:all`, or in both", () => {
    // Act
    const none = saidOf(OURS, rowsWith("scenarios-whole", { runs: [{ daily: "scenarios" }] }));
    const both = saidOf(
      OURS,
      rowsWith("scenarios-whole", { runs: ["check", "check:all", { daily: "scenarios" }] }),
    );

    // Assert
    expect(none).toStrictEqual(["wrong-scenarios check:all null"]);
    expect(both).toStrictEqual(["wrong-scenarios check scenarios-whole"]);
  });
});

describe("what a check is held to", () => {
  it("is an approved list where its moon task names one, and nowhere else", () => {
    // Arrange
    const tasks = Object.entries(OURS)
      .filter(([file]) => file.endsWith(".yml"))
      .flatMap(([, text]) => tasksIn(text));

    // Act
    const named = new Set(
      tasks
        .map((body) => body.replaceAll(/^\s*#.*$/gmu, ""))
        .filter((body) => body.includes(".approved.json"))
        .map((body) => body.slice(0, body.indexOf(":"))),
    );

    // Assert
    expect(named.size).toBeGreaterThan(5);
    expect(
      CHECK_ROWS.filter(({ heldTo }) => String(heldTo) === "approved-list")
        .map(({ name }) => String(name))
        .toSorted(),
    ).toStrictEqual([...named].toSorted());
  });
});
