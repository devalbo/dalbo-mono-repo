import { shownWords } from "dalbo-brands";
import { heldLockSchema, timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { holdOf } from "#src/recording/trouble/steps.ts";
import {
  type Hold,
  holdSchema,
  momentSchema,
  type StepDone,
  stepSchema,
} from "#src/recording/trouble/trouble.contract.ts";

/** Where a hold's time went, the part in no step too (slice-033d, Design 4). */

type Ms = z.input<typeof momentSchema>;
type Through = z.input<typeof stepSchema>["through"];

const at = (ms: Ms) => momentSchema.parse(ms);

/** `step` done from one moment to another, in no other step. */
const done = (step: Parameters<typeof shownWords>[0], from: Ms, to: Ms): StepDone => ({
  step: shownWords(step),
  kind: "store",
  inside: null,
  from: at(from),
  to: at(to),
  through: null,
  ended: true,
});
const inside = (outer: Parameters<typeof shownWords>[0], step: StepDone): StepDone => ({
  ...step,
  inside: shownWords(outer),
});
const through = (rows: Through, step: StepDone): StepDone => ({
  ...step,
  through: stepSchema.shape.through.parse(rows),
});

/** The folder's lock had from 1000 to 1100, these done in it. */
const heldWith = (...steps: readonly StepDone[]): Hold => {
  const hold = {
    lock: heldLockSchema.parse("folder"),
    since: timestampSchema.parse("2026-12-27T21:00:00.000Z"),
    waitedInsideMs: holdSchema.shape.waitedInsideMs.parse(0),
    from: at(1000),
    to: at(1100),
    ended: true,
  };
  return holdOf(hold, steps);
};

describe("the time in no step (slice-033d)", () => {
  it.each([
    ["with none, all of it", [], 100],
    ["what one leaves", [done("a", 1000, 1040)], 60],
    ["none, where one covers it", [done("a", 1000, 1100)], 0],
    ["two after each other, both taken off", [done("a", 1000, 1030), done("b", 1050, 1090)], 30],
    ["two side by side, taken off once", [done("a", 1000, 1060), done("b", 1020, 1080)], 20],
    [
      "one in another, taken off once",
      [done("a", 1000, 1060), inside("a", done("b", 1010, 1050))],
      40,
    ],
    ["told out of order, the same", [done("b", 1050, 1090), done("a", 1000, 1030)], 30],
    ["one begun before it, by its time in it", [done("a", 900, 1020)], 80],
    ["one ended after it, by its time in it", [done("a", 1090, 1400)], 90],
    ["never less than none", [done("a", 900, 1400), done("b", 1000, 1100)], 0],
  ])("is, %s", (_what, steps, inNoStepMs) => {
    // Act
    const hold = heldWith(...steps);

    // Assert
    expect(hold.inNoStepMs).toBe(inNoStepMs);
    expect(hold.ms).toBe(100);
  });
});

describe("a hold's steps (slice-033d)", () => {
  it("are one row a step, how often it was done and what it went through added up", () => {
    // Act
    const { steps } = heldWith(
      through(3, done("list", 1000, 1010)),
      through(4, done("list", 1020, 1050)),
    );

    // Assert
    expect(steps).toStrictEqual([
      { step: "list", inside: null, times: 2, ms: 40, ended: true, through: 7 },
    ]);
  });

  it("are the time one at least was going, where the same is done twice at once", () => {
    // Act
    const { steps } = heldWith(done("list", 1000, 1030), done("list", 1010, 1050));

    // Assert
    expect(steps).toMatchObject([{ times: 2, ms: 50, through: null }]);
  });
});

describe("a step done in others, or past its hold (slice-033d)", () => {
  it("is a row for each it was done in", () => {
    // Act
    const { steps } = heldWith(
      inside("sqlite writeHeld", done("write", 1000, 1010)),
      inside("jsonl-fs staging", done("write", 1020, 1050)),
    );

    // Assert
    expect(steps).toHaveLength(2);
    expect(steps).toStrictEqual(
      expect.arrayContaining([
        { step: "write", inside: "sqlite writeHeld", times: 1, ms: 10, ended: true, through: null },
        { step: "write", inside: "jsonl-fs staging", times: 1, ms: 30, ended: true, through: null },
      ]),
    );
  });

  it("has the whole of its time, though it ran past the hold", () => {
    // Act
    const { steps } = heldWith(done("a", 900, 1400));

    // Assert
    expect(steps).toMatchObject([{ ms: 500 }]);
  });

  it("makes a hold as the contract has it, a part of a ms or not", () => {
    // Act
    const hold = heldWith(done("a", 1000.25, 1033.7));

    // Assert
    expect(holdSchema.safeParse(hold).success).toBe(true);
  });
});
