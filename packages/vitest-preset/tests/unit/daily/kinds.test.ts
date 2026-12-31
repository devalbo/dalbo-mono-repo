import { globSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { DAILY_RUNS } from "#src/daily/checksOf.ts";
import { configFileSchema, kindOfConfig } from "#src/daily/kinds.ts";

/** DAILY-03 (slice-031e): a kind of test a package has is one a daily runs. */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..", "..", "packages");
type File = z.input<typeof configFileSchema>;
const kindOf = (file: File) => kindOfConfig(configFileSchema.parse(file));
const DAILY = new Set(DAILY_RUNS.map(String));
const notDaily = (files: readonly File[]) => files.filter((file) => !DAILY.has(kindOf(file)));

describe("the kinds a daily runs", () => {
  it("has every package's", () => {
    // Arrange
    const configs = globSync("*/vitest*.config.*", { cwd: PACKAGES });

    // Assert
    expect(configs).toContain(join("dalbo", "vitest.scenarios.config.ts"));

    // Act, Assert
    expect(notDaily(configs)).toStrictEqual([]);
  });

  it("hasn't one made up, so its config fails the test above", () => {
    // Arrange
    const made = join("dalbo", "vitest.fuzz.config.ts");

    // Act, Assert
    expect(notDaily([join("dalbo", "vitest.config.ts"), made])).toStrictEqual([made]);
  });

  it("each has a package that has it, so none is a name left behind", () => {
    // Arrange
    const has = new Set(
      globSync("*/vitest*.config.*", { cwd: PACKAGES }).map((file) => kindOf(file)),
    );

    // Act, Assert
    expect(DAILY_RUNS.filter((kind) => !has.has(kindOf(`vitest.${kind}.config.ts`)))).toStrictEqual(
      [],
    );
  });
});

describe("a config's kind", () => {
  it.each([
    ["vitest.config.ts", "unit"],
    ["packages/dalbo/vitest.config.ts", "unit"],
    ["packages/dalbo/vitest.stress.config.ts", "stress"],
    ["packages/dalbo/vitest.e2e.config.ts", "e2e"],
    ["packages/a/vitest.two-words.config.ts", "two-words"],
  ])("of %s is %s", (file, kind) => {
    // Act, Assert
    expect(kindOf(file)).toBe(kind);
  });

  it.each(["vite.config.ts", "packages/a/moon.yml", "vitest.config.ts.bak"])(
    "isn't made up where it's no config of Vitest's: %s",
    (file) => {
      // Act, Assert
      expect(() => kindOf(file)).toThrow(file);
    },
  );
});
