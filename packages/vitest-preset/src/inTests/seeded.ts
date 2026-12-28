import { counted } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/** A case's seed; how many cases; and a number drawn, or its bound: whole numbers all. */
const wholeSchema = counted("a seed, a count of cases, or a draw", z.number().int().nonnegative());
type Whole = Inferred<typeof wholeSchema>;

/**
 * A seeded generator for the property checks (cl-rv1's verification of slice-003a2c, P1 and P2), in
 * the preset so every package's property tests take one seed alike (slice-022c, Design 3): no
 * dependency, and a failure names its seed, so it runs again the same with DALBO_SEED=<seed>.
 */
export interface Random {
  /** A whole number from 0 to below `n`. */
  readonly below: (n: Whole) => Whole;
}

const STEP = 0x6d_2b_79_f5;
/** mulberry32: small, fast, and the same everywhere for a seed. */
export const seededRandom = (seed: Whole): Random => {
  // The one number it goes on from, in 32 bits, so an addition past them wraps as mulberry32's does.
  const state = Uint32Array.of(seed);
  const next = () => {
    Atomics.add(state, 0, STEP);
    const at = Atomics.load(state, 0);
    const mixed = Math.imul(at ^ (at >>> 15), at | 1);
    const again = mixed ^ (mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61));
    return ((again ^ (again >>> 14)) >>> 0) / 2 ** 32;
  };
  return { below: (n) => Math.floor(next() * n) };
};

/**
 * The first seed: DALBO_SEED, or 1 when it's unset or empty; refused when it isn't a whole number, as
 * `NaN` would run no case and every check would pass (cl-vk7's finding 1 on slice-022c).
 */
export const firstSeed = (
  raw: NodeJS.ProcessEnv["DALBO_SEED"] = process.env["DALBO_SEED"],
): Whole => {
  if (raw === undefined || raw === "") return 1;
  if (!/^\d{1,9}$/u.test(raw)) throw new Error(`DALBO_SEED is not a whole number: ${raw}`);
  return Number(raw);
};

/** As many seeds as there are cases, from DALBO_SEED, or 1. */
const seedsFor = (cases: Whole): readonly Whole[] => {
  const first = firstSeed();
  return Array.from({ length: cases }, (_, index) => first + index);
};

/** Runs `check` for `cases` seeds from DALBO_SEED, or 1; a failure says which seed. */
export const generated = (cases: Whole, check: (random: Random) => void): void => {
  for (const seed of seedsFor(cases)) {
    try {
      check(seededRandom(seed));
    } catch (error) {
      throw new Error(`failed at seed ${seed} (DALBO_SEED=${seed} runs it first)`, {
        cause: error,
      });
    }
  }
};

/** As `generated`, for a check that waits: the cases one after another, never at once. */
export const generatedAsync = async (
  cases: Whole,
  check: (random: Random) => Promise<void>,
): Promise<void> => {
  for (const seed of seedsFor(cases)) {
    try {
      await check(seededRandom(seed));
    } catch (error) {
      throw new Error(`failed at seed ${seed} (DALBO_SEED=${seed} runs it first)`, {
        cause: error,
      });
    }
  }
};
