import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DAILY_KINDS,
  DAILY_TASKS,
  configFileSchema,
  kindOfConfig,
} from "../../../src/daily/kinds.ts";

/** DAILY-03 (slice-031e): a kind of test a package has is one a daily runs. */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..");
const kindOf = (file: string) => kindOfConfig(configFileSchema.parse(file));
const DAILY = new Set<string>(DAILY_KINDS);
const notDaily = (files: readonly string[]) => files.filter((file) => !DAILY.has(kindOf(file)));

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

/** The tasks named under a file's `tasks:`. */
const tasksIn = (text: string) =>
  [...(text.split(/^tasks:$/mu)[1] ?? "").matchAll(/^ {2}(?<name>[\w-]+):$/gmu)].map(
    ({ groups }) => groups?.["name"] ?? "",
  );
const notIn = (tasks: ReadonlySet<string>) =>
  Object.values(DAILY_TASKS).filter((task) => !tasks.has(task));

// Asked for a task no package has beside one that's there, moon runs the one, says nothing of the other, and exits 0.
describe("the task a daily runs each kind by", () => {
  const ROOT = join(PACKAGES, "..");
  const TASKS = new Set(
    globSync(["moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT }).flatMap(
      (file) => tasksIn(readFileSync(join(ROOT, file), "utf8")),
    ),
  );

  it("is one there is", () => {
    expect(notIn(TASKS)).toEqual([]);
  });

  it("is found missing where it's been renamed, or is only spoken of", () => {
    const text = "tasks:\n  # scenarios-whole:\n  scenarios-all:\n    env:\n      stress:\n";
    expect(tasksIn(text)).toEqual(["scenarios-all"]);
    const left = new Set([...TASKS].filter((task) => task !== "scenarios-whole"));
    expect(notIn(left)).toEqual(["scenarios-whole"]);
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
