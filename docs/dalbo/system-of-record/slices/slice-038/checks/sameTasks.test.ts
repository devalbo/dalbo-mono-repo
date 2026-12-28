import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/**
 * NAKED-05 (slice-038): `check` and `check:whole` run the same tasks but for the scenarios' own. One put in `check` alone
 * would never run before a land, and nothing would say so (cl-rp1/381#1).
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const { scripts } = z
  .object({ scripts: z.object({ check: z.string(), "check:whole": z.string() }) })
  .parse(JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")));

const tasksOf = (script: string): readonly string[] =>
  script
    .split(" ")
    .filter((word) => /^[\w-]*:[\w-]+$/u.test(word))
    .toSorted();

/** What one of them runs and the other doesn't, each scenarios' task by the one name. */
const apart = (check: string, whole: string): readonly string[] => {
  const ordinary = tasksOf(check);
  const all = tasksOf(whole).map((task) => (task === ":scenarios-whole" ? ":scenarios" : task));
  return [
    ...ordinary.filter((task) => !all.includes(task)).map((task) => `check alone: ${task}`),
    ...all.filter((task) => !ordinary.includes(task)).map((task) => `check:whole alone: ${task}`),
  ];
};

describe("pnpm check and pnpm check:whole", () => {
  it("run the same tasks, but for the scenarios' own", () => {
    expect(tasksOf(scripts.check).length).toBeGreaterThan(10);
    expect(tasksOf(scripts.check)).toContain(":scenarios");
    expect(tasksOf(scripts["check:whole"])).toContain(":scenarios-whole");
    expect(apart(scripts.check, scripts["check:whole"])).toEqual([]);
  });

  it("are told apart by a task put in one alone, either way", () => {
    expect(apart(`${scripts.check} :planted`, scripts["check:whole"])).toEqual([
      "check alone: :planted",
    ]);
    expect(apart(scripts.check, `${scripts["check:whole"]} root:planted`)).toEqual([
      "check:whole alone: root:planted",
    ]);
  });

  it("check:whole takes nothing from the cache, and says it's whole", () => {
    expect(scripts["check:whole"].split(" ")).toContain("--force");
    expect(scripts["check:whole"]).toMatch(/^DALBO_TEST_RUN=whole moon run /u);
  });
});
