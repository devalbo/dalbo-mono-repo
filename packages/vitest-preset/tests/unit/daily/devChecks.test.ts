import { describe, expect, expectTypeOf, it } from "vitest";
import type { DevCheckType } from "#src/daily/checkList.contract.ts";
import { devCheck } from "#src/daily/devChecks.ts";
import { changed, OURS, rowsWith, saidByRows, saidOf, scripted, type Written } from "./asked.ts";

/** slice-038a, afresh for slice-047a: a check renamed in one place, or lost, is found, where moon drops it with no word. */

describe("DEVCHECK-01: a check named in our code", () => {
  it("is one of the list's words, with no cast", () => {
    // Act
    const named: DevCheckType = devCheck("coverage");

    // Assert
    expect(named).toBe("coverage");
  });

  it("doesn't compile as any other, or as a plain string: the typecheck holds these", () => {
    // Act, Assert
    expectTypeOf<"coverage">().not.toExtend<DevCheckType>();
    expectTypeOf<"coverage">().toExtend<Parameters<typeof devCheck>[0]>();
    expectTypeOf<"coverrage">().not.toExtend<Parameters<typeof devCheck>[0]>();
    // Called as JavaScript would call it, where no typecheck is.
    expect(() => {
      Reflect.apply(devCheck, undefined, ["coverrage"]);
    }).toThrow("invalid_value");
  });
});

const CHECKS_YML = ".moon/tasks/checks.yml";

describe("DEVCHECK-02: this repo's own scripts, moon files and list", () => {
  it("agree", () => {
    // Act
    const said = saidOf(OURS);

    // Assert
    expect(said).toStrictEqual([]);
  });

  it("don't where a name is changed in the stress script, its package before it", () => {
    // Act
    const said = saidOf(scripted("stress", (was) => was.replace("dalbo:stress", "dalbo:strain")));

    // Assert
    expect(said).toStrictEqual(["names-another stress strain", "never-run stress stress"]);
  });

  it.each([
    ["the tasks packages inherit", CHECKS_YML, "coverage"],
    ["a package's own", "packages/dalbo/moon.yml", "test-tags"],
    ["the root's own", "moon.yml", "secrets-scan"],
  ])("don't where a name is changed in %s, said by both its names", (_name, file, name) => {
    // Act
    const said = saidOf(changed(file, `\n  ${name}:\n`, `\n  ${name}ed:\n`));

    // Assert
    expect(said).toContain(`task-not-listed ${name}ed`);
    expect(said).toContain(`no-task ${name}`);
  });

  it("don't where a name is changed in the list alone", () => {
    // Act
    const said = saidByRows(rowsWith("secrets-scan", { name: "secrets-scanned" }));

    // Assert
    expect(said).toStrictEqual(["no-task secrets-scanned", "task-not-listed secrets-scan"]);
  });
});

describe("DEVCHECK-02: a name that's only added, or only looks like one", () => {
  it("aren't agreed with by a name in a comment, or deeper than a task's", () => {
    // Act
    const said = saidOf(
      changed(
        "moon.yml",
        "\n  secrets-scan:\n",
        "\n  # secrets-scan:\n  other:\n    secrets-scan:\n",
      ),
    );

    // Assert
    expect(said).toContain("no-task secrets-scan");
    expect(said).toContain("task-not-listed other");
  });

  it("don't where a name the list has not is only added to moon's files", () => {
    // Act
    const said = saidOf(
      changed("moon.yml", "\ntasks:\n", '\ntasks:\n  planted:\n    command: "a"\n'),
    );

    // Assert
    expect(said).toStrictEqual(["task-not-listed planted"]);
  });
});

describe("DEVCHECK-02: what isn't looked at", () => {
  // Else a rename in one of them would pass from moon's cache, this test not run (AGENTS.md; cl-rp1/398#2).
  it("has each file read named in the inputs of the check that runs this test", () => {
    // Act
    const inputs = OURS["packages/vitest-preset/moon.yml"];

    // Assert
    for (const file of [
      "/package.json",
      "/dev-checks.json",
      "/moon.yml",
      "/.moon/workspace.yml",
      "/.moon/tasks/*.yml",
      "/packages/*/moon.yml",
    ])
      expect(inputs).toContain(`"${file}"`);
  });

  it.each([
    ["moon run", "moon run :lint"],
    ["moon exec", "DALBO_TEST_RUN=check moon exec --force :lint :gone"],
    ["moon check", "moon check --all"],
    ["moon ci", "moon ci :lint"],
    ["a word before run", "moon --quiet run :lint"],
  ])("is another script with %s in it, which is said", (_name, text) => {
    // Act
    const said = saidOf(scripted("format", () => text));

    // Assert
    expect(said).toStrictEqual(["script-not-looked-at format"]);
  });
});

const RUN = "node packages/vitest-preset/bin/checkRun.ts";
const CHECK = "node packages/vitest-preset/bin/check.ts";
const DALBO = "node packages/dalbo/bin/here.ts dalbo check";

describe("DEVCHECK-03: a command that isn't the one that reads the list", () => {
  it.each([
    ["check", "moon run by its names", `${RUN} check -- moon run :typecheck :lint`],
    ["check", "started with no row kept of it", `${CHECK} check`],
    ["check", "started with no line kept of it by dalbo", `${RUN} check -- ${CHECK} check`],
    ["check", "check:all's", `${DALBO} --before main`],
    ["check", "of no step, so quick's", DALBO],
    ["check:all", "check's", `${DALBO} --before review`],
    ["check:all", "from the cache each time", `${DALBO} --before main --cached`],
    ["quick", "moon run by its names", `${RUN} quick -- moon run :quick-unit`],
    ["daily", "another program", `${RUN} daily -- node packages/dalbo/tests/stress/list.ts`],
  ])("%s is found, %s", (command, _how, text) => {
    // Act
    const said = saidOf(scripted(command, () => text));

    // Assert
    expect(said).toStrictEqual([`not-its-command ${command}`]);
  });
});

describe("DEVCHECK-03: a check no script runs", () => {
  it("is found where its row says stress runs it, and stress's script names another", () => {
    // Act
    const said = saidByRows(
      rowsWith("property", { runs: ["check", "check:all", { daily: "property" }, "stress"] }),
    );

    // Assert
    expect(said).toStrictEqual(["never-run stress property"]);
  });

  it.each([
    ["runs no moon", () => "node a.ts"],
    ["passes whatever happens", (was: Written) => `${was} || true`],
    ["only prints it", (was: Written) => was.replace("moon run", "echo moon run")],
    ["keeps no row of its run", (was: Written) => was.replace(/^.* -- moon/u, "moon")],
    [
      "keeps its run by another's name",
      (was: Written) => was.replace(/checkRun.ts \w+/u, "$&-too"),
    ],
  ])("is e2e, or stress, where its script %s", (_how, text) => {
    // Act
    const said = [saidOf(scripted("e2e", text)), saidOf(scripted("stress", text))];

    // Assert
    expect(said).toStrictEqual([["never-run e2e end-to-end"], ["never-run stress stress"]]);
  });

  it("is stress, where its script keeps its run as e2e's", () => {
    // Act
    const said = saidOf(
      scripted("stress", (was) => was.replace("checkRun.ts stress", "checkRun.ts e2e")),
    );

    // Assert
    expect(said).toStrictEqual(["never-run stress stress"]);
  });

  it("is said of stress's script where the row doesn't say it runs it", () => {
    // Act
    const said = saidByRows(rowsWith("stress", { runs: [{ daily: "stress" }] }));

    // Assert
    expect(said).toStrictEqual(["names-another stress stress"]);
  });
});
