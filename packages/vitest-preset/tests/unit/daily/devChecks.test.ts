import { describe, expect, it } from "vitest";
import type { Inferred } from "dalbo-brands";
import {
  type checkScriptSchema,
  type DevCheckType,
  scriptTextSchema,
} from "../../../src/daily/devCheck.contract.ts";

type ScriptText = Inferred<typeof scriptTextSchema>;
import { devCheck } from "../../../src/daily/devChecks.ts";
import { changed, OURS, saidOf, scripted } from "./asked.ts";

/** slice-038a: a check renamed in one place, or lost by a script, is found, where moon drops it with no word. */

describe("DEVCHECK-01: a check named in our code", () => {
  it("is one of the list's words, with no cast", () => {
    const named: DevCheckType = devCheck("coverage");
    expect(named).toBe("coverage");
  });

  it("doesn't compile as any other, or as a plain string: the typecheck holds these", () => {
    // @ts-expect-error a plain string where a check is wanted
    const plain: DevCheckType = "coverage";
    // @ts-expect-error a word that isn't in the list
    expect(() => devCheck("coverrage")).toThrow();
    expect(plain).toBe("coverage");
  });
});

const CHECKS_YML = ".moon/tasks/checks.yml";

describe("DEVCHECK-02: this repo's own scripts, moon files and list", () => {
  it("agree", () => {
    expect(saidOf(OURS)).toEqual([]);
  });

  it("don't where a name is changed in one script", () => {
    expect(saidOf(scripted("check", (was) => was.replace(":lint", ":lints")))).toEqual([
      "in-one-alone check:all lint",
      "script-names-no-check check lints",
    ]);
  });

  it("don't where a name is changed in the stress script, its package before it", () => {
    expect(
      saidOf(scripted("stress", (was) => was.replace("dalbo:stress", "dalbo:strain"))),
    ).toEqual(["script-names-no-check stress strain"]);
  });

  it.each([
    ["the tasks packages inherit", CHECKS_YML, "exclusions"],
    ["a package's own", "packages/dalbo/moon.yml", "test-tags"],
    ["the root's own", "moon.yml", "secrets-scan"],
  ])("don't where a name is changed in %s, said by both its names", (_name, file, name) => {
    const said = saidOf(changed(file, `\n  ${name}:\n`, `\n  ${name}ed:\n`));
    expect(said).toContain(`task-not-listed ${name}ed`);
    expect(said).toContain(`no-task ${name}`);
  });

  it("don't where every script and moon file has a new name, and the list the old", () => {
    const files = changed(CHECKS_YML, "\n  exclusions:\n", "\n  excluded:\n");
    const said = saidOf(changed("package.json", ":exclusions ", ":excluded ", files));
    for (const problem of [
      "script-names-no-check check excluded",
      "script-names-no-check check:all excluded",
      "task-not-listed excluded",
      "no-task exclusions",
      "never-run exclusions",
    ])
      expect(said).toContain(problem);
  });
});

describe("DEVCHECK-02: a name that's only added, or only looks like one", () => {
  it("aren't agreed with by a name in a comment, or deeper than a task's", () => {
    const only = changed(
      "moon.yml",
      "\n  secrets-scan:\n",
      "\n  # secrets-scan:\n  other:\n    secrets-scan:\n",
    );
    expect(saidOf(only)).toContain("no-task secrets-scan");
    expect(saidOf(only)).toContain("task-not-listed other");
  });

  it("don't where a name the list has not is only added, to a script or to moon's files", () => {
    expect(saidOf(scripted("check:all", (was) => was.replace(":lint", ":lint :planted")))).toEqual([
      "script-names-no-check check:all planted",
    ]);
    expect(
      saidOf(changed("moon.yml", "\ntasks:\n", '\ntasks:\n  planted:\n    command: "a"\n')),
    ).toEqual(["task-not-listed planted"]);
  });

  // Else a rename in one of them would pass from moon's cache, this test not run (AGENTS.md; cl-rp1/398#2).
  it("are each named in the inputs of the check that runs this test", () => {
    for (const file of [
      "/package.json",
      "/dev-checks.json",
      "/moon.yml",
      "/.moon/workspace.yml",
      "/.moon/tasks/*.yml",
    ])
      expect(OURS["packages/vitest-preset/moon.yml"]).toContain(`"${file}"`);
    expect(OURS["packages/vitest-preset/moon.yml"]).toContain('"/packages/*/moon.yml"');
  });

  it.each([
    ["moon run", "moon run :lint"],
    ["moon exec", "DALBO_TEST_RUN=check moon exec --force :lint :gone"],
  ])("aren't all looked at where another script has %s in it", (_name, text) => {
    expect(saidOf(scripted("quick", () => text))).toEqual(["script-not-looked-at quick"]);
  });
});

/** A check taken out of the scripts named. */
const without = (check: DevCheckType, ...scripts: readonly Inferred<typeof checkScriptSchema>[]) =>
  scripts.reduce(
    (files, name) => scripted(name, (was) => was.replace(` :${check} `, " "), files),
    OURS,
  );

describe("DEVCHECK-03: a check no script runs", () => {
  it("is found, its task there or not", () => {
    expect(saidOf(without(devCheck("sizes"), "check", "check:all"))).toEqual(["never-run sizes"]);
  });

  it("isn't one that `daily` runs alone, or `stress`", () => {
    // `integration` is in `daily`'s own tasks, and `scenarios` in `check` and no other.
    expect(saidOf(without(devCheck("integration"), "check", "check:all"))).toEqual([]);
    expect(saidOf(scripted("stress", () => "node a.ts"))).toEqual([]);
  });
});

const put = (check: ScriptText, all: ScriptText) =>
  scripted(
    "check:all",
    (was) => was.replace(" :scenarios-whole ", all),
    scripted("check", (was) => was.replace(" :scenarios ", check)),
  );

describe("DEVCHECK-04: what `check` and `check:all` run", () => {
  it("is told apart by a check in one alone, either way", () => {
    expect(saidOf(without(devCheck("sizes"), "check:all"))).toEqual(["in-one-alone check sizes"]);
    expect(saidOf(without(devCheck("sizes"), "check"))).toEqual(["in-one-alone check:all sizes"]);
  });
  const FEW = scriptTextSchema.parse(" :scenarios ");
  const WHOLE = scriptTextSchema.parse(" :scenarios-whole ");
  const BOTH = scriptTextSchema.parse(`${FEW}${WHOLE}`);
  const NONE = scriptTextSchema.parse(" ");
  it.each([
    ["the ordinary scenarios in both", FEW, FEW, ["wrong-scenarios check:all scenarios"]],
    [
      "the whole ones in both",
      WHOLE,
      WHOLE,
      ["never-run scenarios", "wrong-scenarios check scenarios-whole"],
    ],
    [
      "the two swapped",
      WHOLE,
      FEW,
      ["wrong-scenarios check scenarios-whole", "wrong-scenarios check:all scenarios"],
    ],
    ["none in `check`", NONE, WHOLE, ["never-run scenarios", "wrong-scenarios check null"]],
    ["none in `check:all`", FEW, NONE, ["wrong-scenarios check:all null"]],
    ["both of them in `check`", BOTH, WHOLE, ["wrong-scenarios check scenarios-whole"]],
    ["both of them in `check:all`", FEW, BOTH, ["wrong-scenarios check:all scenarios"]],
  ])("is wrong with %s", (_name, check, all, said) => {
    expect(saidOf(put(check, all))).toEqual(said);
  });

  it.each([
    ["--force", " --force", ""],
    ["DALBO_TEST_RUN=whole", "DALBO_TEST_RUN=whole ", ""],
    ["DALBO_TEST_RUN=whole", "DALBO_TEST_RUN=whole", "DALBO_TEST_RUN=check"],
  ])("isn't all of it without %s", (what, from, to) => {
    expect(saidOf(scripted("check:all", (was) => was.replace(from, to)))).toEqual([
      `all-without ${what}`,
    ]);
  });
});
