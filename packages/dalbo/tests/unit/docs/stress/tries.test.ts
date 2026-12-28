import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { rulesOut, stepFor } from "../../../stress/judging/tries.ts";
import {
  seedSchema,
  triesSchema,
  writerStepSchema,
} from "../../../stress/judging/daily.contract.ts";

/** DAILY-01 and DAILY-02 (slice-031e): which step a seed kills before, and what a number of tries rules out. */

type Count = z.input<typeof writerStepSchema>["n"];
const steps = (many: Count) =>
  Array.from({ length: many }, (_, at) =>
    writerStepSchema.parse({ n: at + 1, does: `step ${at + 1}` }),
  );
const killedBefore = (many: Count, seed: z.input<typeof seedSchema>) =>
  stepFor(steps(many), seedSchema.parse(seed)).n;
const upTo = (many: Count) => Array.from({ length: many }, (_, at) => at + 1);

describe("the step a seed kills before", () => {
  it.each([1, 14, 279])("is each of %i steps once, in turn, for as many seeds", (many) => {
    // Act, Assert
    expect(upTo(many).map((seed) => killedBefore(many, seed))).toEqual(upTo(many));
  });

  it("begins again one past the last, and comes back for the same seed", () => {
    // Act, Assert
    expect(killedBefore(14, 15)).toBe(1);
    expect(killedBefore(14, 28)).toBe(14);
    expect(killedBefore(14, 9)).toBe(killedBefore(14, 9 + 14));
  });

  it("is the last for seed 0, which DALBO_SEED may be", () => {
    // Act, Assert
    expect(killedBefore(14, 0)).toBe(14);
  });

  it("is a fault of the test where the writer took no steps", () => {
    // Act, Assert
    expect(() => killedBefore(0, 1)).toThrow(/no step/u);
  });
});

const rarest = (tries: z.input<typeof triesSchema>) => Number(rulesOut(triesSchema.parse(tries)));

describe("what tries with no failure rule out", () => {
  it.each([
    [60, 20],
    [20, 7],
    [1, 1],
  ])("%i tries, 1 in %i", (tries, oneIn) => {
    // Act, Assert
    expect(rarest(tries)).toBe(oneIn);
  });

  it("is the rarest they do, 19 times in 20: one rarer would be missed oftener", () => {
    // Act, Assert
    for (const tries of upTo(300)) {
      const missed = (oneIn: ReturnType<typeof rarest>) => (1 - 1 / oneIn) ** tries;
      expect(missed(rarest(tries))).toBeLessThanOrEqual(0.05);
      expect(missed(rarest(tries) + 1)).toBeGreaterThan(0.05);
    }
  });
});
