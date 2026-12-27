import { globSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { DAILY_KINDS } from "#src/daily/checksOf.ts";
import { configFileSchema, kindOfConfig } from "#src/daily/kinds.ts";

/** DAILY-03 (slice-031e): a kind of test a package has is one a daily runs. */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..");
type File = z.input<typeof configFileSchema>;
const kindOf = (file: File) => kindOfConfig(configFileSchema.parse(file));
const DAILY = new Set(DAILY_KINDS.map(String));
const notDaily = (files: readonly File[]) => files.filter((file) => !DAILY.has(kindOf(file)));

describe("the kinds a daily runs", () => {
  it("has every package's", () => {
    const configs = globSync("*/vitest*.config.*", { cwd: PACKAGES });
    expect(configs).toContain(join("dalbo", "vitest.scenarios.config.ts"));
    expect(notDaily(configs)).toEqual([]);
  });

  it("hasn't one made up, so its config fails the test above", () => {
    const made = join("dalbo", "vitest.fuzz.config.ts");
    expect(notDaily([join("dalbo", "vitest.config.ts"), made])).toEqual([made]);
  });

  it("each has a package that has it, so none is a name left behind", () => {
    const has = new Set(
      globSync("*/vitest*.config.*", { cwd: PACKAGES }).map((file) => kindOf(file)),
    );
    expect(DAILY_KINDS.filter((kind) => !has.has(kindOf(`vitest.${kind}.config.ts`)))).toEqual([]);
  });
});

describe("a config's kind", () => {
  it.each([
    ["vitest.config.ts", "unit"],
    ["packages/dalbo/vitest.config.ts", "unit"],
    ["packages/dalbo/vitest.stress.config.ts", "stress"],
    ["packages/a/vitest.two-words.config.ts", "two-words"],
  ])("of %s is %s", (file, kind) => {
    expect(kindOf(file)).toBe(kind);
  });

  it.each(["vite.config.ts", "packages/a/moon.yml", "vitest.config.ts.bak"])(
    "isn't made up where it's no config of Vitest's: %s",
    (file) => {
      expect(() => kindOf(file)).toThrow(file);
    },
  );
});
