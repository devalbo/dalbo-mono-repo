import { afterEach, describe, expect, it, vi } from "vitest";
import { firstSeed, generated, generatedAsync, seededRandom } from "#src/inTests/seeded.ts";

/** Twenty draws below 7 for `seed`. */
const draws = (seed: ReturnType<typeof firstSeed>) => {
  const random = seededRandom(seed);
  return Array.from({ length: 20 }, () => random.below(7));
};

describe("a seeded generator (slice-022c, Design 3)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("gives the same numbers for a seed, each below its bound", () => {
    // Act, Assert
    expect(draws(42)).toStrictEqual(draws(42));
    expect(draws(42).join(" ")).not.toBe(draws(43).join(" "));
    expect(Math.min(...draws(42))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...draws(42))).toBeLessThan(7);
  });

  it("runs a check a case a seed, from DALBO_SEED or 1, and names the seed that fails", () => {
    // Arrange
    const check = vi.fn<Parameters<typeof generated>[1]>();

    // Act
    generated(3, check);

    // Assert
    expect(check).toHaveBeenCalledTimes(3);

    // Arrange
    vi.stubEnv("DALBO_SEED", "10");

    // Act, Assert
    expect(() => {
      generated(5, () => {
        throw new Error("no");
      });
    }).toThrow("failed at seed 10 (DALBO_SEED=10 runs it first)");
  });
});

describe("a seeded generator, of checks that wait", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("runs a check that waits the same, one case after another", async () => {
    // Arrange
    const check = vi.fn<Parameters<typeof generatedAsync>[1]>().mockResolvedValue();

    // Act
    await generatedAsync(4, check);

    // Assert
    expect(check).toHaveBeenCalledTimes(4);

    // Arrange
    vi.stubEnv("DALBO_SEED", "7");

    // Act, Assert
    await expect(generatedAsync(2, () => Promise.reject(new Error("no")))).rejects.toThrow(
      "failed at seed 7 (DALBO_SEED=7 runs it first)",
    );
  });
});

describe("the first seed (cl-vk7's finding 1 on slice-022c)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is DALBO_SEED, or 1 unset or empty, and refuses one that isn't a whole number", () => {
    // Act, Assert
    expect([firstSeed(""), firstSeed("12345")]).toStrictEqual([1, 12_345]);
    for (const bad of ["abc", "1.5", "-3", "1e3", "12345678901"]) {
      expect(() => firstSeed(bad), bad).toThrow(`DALBO_SEED is not a whole number: ${bad}`);
    }
  });

  it("stops a run with such a seed before any case, where NaN would have run none and passed", () => {
    // Arrange
    vi.stubEnv("DALBO_SEED", "abc");

    // Act, Assert
    expect(() => {
      generated(3, (random) => {
        random.below(2);
      });
    }).toThrow("DALBO_SEED is not a whole number: abc");
  });
});
