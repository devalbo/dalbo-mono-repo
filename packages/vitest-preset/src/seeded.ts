/**
 * A seeded generator for the property checks (cl-rv1's verification of slice-003a2c, P1 and P2), in
 * the preset so every package's property tests take one seed alike (slice-022c, Design 3): no
 * dependency, and a failure names its seed, so it runs again the same with DALBO_SEED=<seed>.
 */
export interface Random {
  /** A whole number from 0 to below `n`. */
  readonly below: (n: number) => number;
}

/** mulberry32: small, fast, and the same everywhere for a seed. */
export const seededRandom = (seed: number): Random => {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { below: (n) => Math.floor(next() * n) };
};

/**
 * The first seed: DALBO_SEED, or 1 when it's unset or empty; refused when it isn't a whole number, as
 * `NaN` would run no case and every check would pass (cl-vk7's finding 1 on slice-022c).
 */
export const firstSeed = (raw: string | undefined = process.env["DALBO_SEED"]): number => {
  if (raw === undefined || raw === "") return 1;
  if (!/^\d{1,9}$/u.test(raw)) throw new Error(`DALBO_SEED is not a whole number: ${raw}`);
  return Number(raw);
};

/** Runs `check` for `cases` seeds from DALBO_SEED, or 1; a failure says which seed. */
export const generated = (cases: number, check: (random: Random) => void): void => {
  const first = firstSeed();
  for (let seed = first; seed < first + cases; seed += 1) {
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
  cases: number,
  check: (random: Random) => Promise<void>,
): Promise<void> => {
  const first = firstSeed();
  for (let seed = first; seed < first + cases; seed += 1) {
    try {
      await check(seededRandom(seed));
    } catch (error) {
      throw new Error(`failed at seed ${seed} (DALBO_SEED=${seed} runs it first)`, {
        cause: error,
      });
    }
  }
};
