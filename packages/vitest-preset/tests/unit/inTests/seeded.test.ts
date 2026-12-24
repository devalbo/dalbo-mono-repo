import { afterEach, describe, expect, it, vi } from "vitest";
import { firstSeed, generated, generatedAsync, seededRandom } from "../../../src/inTests/seeded.ts";

afterEach(() => {
  vi.unstubAllEnvs();
});

/** Twenty draws below 7 for `seed`. */
const draws = (seed: ReturnType<typeof firstSeed>) => {
  const random = seededRandom(seed);
  return Array.from({ length: 20 }, () => random.below(7));
};

describe("a seeded generator (slice-022c, Design 3)", () => {
  it("gives the same numbers for a seed, each below its bound", () => {
    expect(draws(42)).toEqual(draws(42));
    expect(draws(42)).not.toEqual(draws(43));
    expect(draws(42).every((n) => n >= 0 && n < 7)).toBe(true);
  });

  it("runs a check a case a seed, from DALBO_SEED or 1, and names the seed that fails", () => {
    const seen: unknown[] = [];
    generated(3, (random) => {
      seen.push(random.below(1000));
    });
    expect(seen).toHaveLength(3);
    vi.stubEnv("DALBO_SEED", "10");
    expect(() => {
      generated(5, () => {
        throw new Error("no");
      });
    }).toThrow("failed at seed 10 (DALBO_SEED=10 runs it first)");
  });

  it("runs a check that waits the same, one case after another", async () => {
    let cases = 0;
    await generatedAsync(4, async () => {
      cases += 1;
      await Promise.resolve();
    });
    expect(cases).toBe(4);
    vi.stubEnv("DALBO_SEED", "7");
    await expect(generatedAsync(2, () => Promise.reject(new Error("no")))).rejects.toThrow(
      "failed at seed 7 (DALBO_SEED=7 runs it first)",
    );
  });
});

describe("the first seed (cl-vk7's finding 1 on slice-022c)", () => {
  it("is DALBO_SEED, or 1 unset or empty, and refuses one that isn't a whole number", () => {
    expect([firstSeed(""), firstSeed("12345")]).toEqual([1, 12345]);
    for (const bad of ["abc", "1.5", "-3", "1e3", "12345678901"]) {
      expect(() => firstSeed(bad), bad).toThrow(`DALBO_SEED is not a whole number: ${bad}`);
    }
  });

  it("stops a run with such a seed before any case, where NaN would have run none and passed", () => {
    vi.stubEnv("DALBO_SEED", "abc");
    expect(() => {
      generated(3, (random) => {
        random.below(2);
      });
    }).toThrow("DALBO_SEED is not a whole number: abc");
  });
});
