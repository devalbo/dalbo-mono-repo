import { utimesSync } from "node:fs";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import type { FolderPath } from "#src/node/places.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { madeUpRepo, RAN, SETTLED } from "#tests/helpers/cases/madeUpRepo.ts";
import { CORES, IN_ALL, suiteIn, textAt } from "#tests/helpers/cases/realSuites.ts";

/** cl-rp1's cases 22, 23 and 24 of slice-031h2, marked P: each way a real Vitest could go over the limit. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const aHome = () => folderPathSchema.parse(tempFolder("shared-cases-"));
/** One that has all but `free` of the workers, till it's killed. */
const hasAllBut = async (home: FolderPath, free: 0 | 1) => {
  const many = IN_ALL - free;
  const its = acting(
    home,
    [{ does: "asks", asked: { most: many, least: many } }, { does: "stays" }],
    null,
    CORES,
  );
  await its.had("asks");
  return its;
};
const MADE = `select had, typed, watching, endedAt is null as there from suites where package = 'made'`;
const madeRows = (home: FolderPath) => rowsOf(home, MADE);

/** What Vitest settled on, each time it started. */
const settledIn = (made: FolderPath) => textAt(made, SETTLED).split("\n").filter(Boolean);

describe("22: a number that's typed", () => {
  it.each([
    ["--maxWorkers=6", ["--maxWorkers=6"], {}, 6],
    ["--maxWorkers=50%", ["--maxWorkers=50%"], {}, Math.round(CORES / 2)],
    ["VITEST_MAX_WORKERS=6", [], { VITEST_MAX_WORKERS: "6" }, 6],
  ])("%s is waited for, and Vitest settles on that many", async (_typed, args, env, many) => {
    // Arrange
    const [home, { made }] = [aHome(), madeUpRepo()];
    const other = await hasAllBut(home, 1);

    // Act
    const its = suiteIn(home, made, ["run", "one", ...args], env);
    await vi.waitFor(
      () => {
        expect(madeRows(home)).toEqual([{ had: null, typed: 1, watching: 0, there: 1 }]);
      },
      { timeout: 20_000 },
    );
    const ranBefore = textAt(made, RAN);
    other.child.kill("SIGKILL");
    const exit = await its.ended;

    // Assert
    expect(ranBefore).toBe("");
    expect([exit, textAt(made, SETTLED)]).toEqual([0, `${many}\n`]);
    expect(madeRows(home)).toMatchObject([{ had: many, typed: 1 }]);
  });
});

describe("22: what Vitest settles on, told by a way the preset doesn't read", () => {
  it("stops the run where it's more than it was given, with no test run", async () => {
    // Arrange
    const [home, { made }] = [aHome(), madeUpRepo()];

    // Act
    const its = suiteIn(home, made, ["run", "one", "--max-workers=9"]);
    const exit = await its.ended;

    // Assert
    const [row] = madeRows(home);
    expect(exit).toBe(1);
    expect(textAt(made, RAN)).toBe("");
    expect(its.wrote()).toContain(`was given ${String(row?.had)} workers, and Vitest settled on 9`);
  });

  it("goes on where it's fewer", async () => {
    // Arrange
    const [home, { made }] = [aHome(), madeUpRepo()];

    // Act
    const exit = await suiteIn(home, made, ["run", "one", "--max-workers=1"]).ended;

    // Assert
    const [row] = madeRows(home);
    expect(row?.had).toBeGreaterThan(1);
    expect([exit, textAt(made, SETTLED), textAt(made, RAN)]).toEqual([0, "1\n", "ran\n"]);
  });
});

describe("23: a Vitest that a test starts", () => {
  it("has 1, and the record has no suite and no worker more for it", async () => {
    // Arrange
    const [home, { made }] = [aHome(), madeUpRepo()];

    // Act
    const its = suiteIn(home, made, ["run", "starts", "--maxWorkers=2"]);
    const exit = await its.ended;

    // Assert
    expect([exit, its.wrote()]).toEqual([0, expect.stringContaining("1 passed")]);
    expect(textAt(made, SETTLED)).toBe("2\n1\n");
    expect(textAt(made, RAN)).toBe("ran\n");
    expect(madeRows(home)).toMatchObject([{ had: 2 }]);
    expect(rowsOf(home, "select max(used) as most from changes")).toEqual([{ most: 2 }]);
  });
});

describe("24: a watching run", () => {
  it("has 1, still has it once its tests have ended, and gives it back as it's closed", async () => {
    // Arrange
    const [home, { made }] = [aHome(), madeUpRepo()];
    const its = suiteIn(home, made, ["watch", "one"]);
    await vi.waitFor(
      () => {
        expect(its.wrote()).toContain("Waiting for file changes");
      },
      { timeout: 30_000 },
    );
    // Its config written again, so Vitest starts itself over: it does so by chance too, told late of the files just made.
    const now = new Date();
    utimesSync(join(made, "vitest.config.ts"), now, now);
    await vi.waitFor(
      () => {
        expect(settledIn(made).length).toBeGreaterThan(1);
      },
      { timeout: 30_000 },
    );

    // Act
    const beside = acting(
      home,
      [{ does: "asks", asked: { most: IN_ALL, least: 1 } }, { does: "stays" }],
      null,
      CORES,
    );
    const hadBeside = await beside.had("asks");
    const whileOpen = madeRows(home);
    beside.child.kill("SIGKILL");
    its.child.kill("SIGTERM");
    await Promise.all([its.ended, beside.ended]);
    const after = acting(
      home,
      [{ does: "asks", asked: { most: IN_ALL, least: IN_ALL } }],
      null,
      CORES,
    );

    // Assert
    expect(settledIn(made).filter((each) => each !== "1")).toStrictEqual([]);
    expect(whileOpen).toEqual([{ had: 1, typed: 0, watching: 1, there: 1 }]);
    expect(hadBeside).toBe(IN_ALL - 1);
    expect(await after.had("asks")).toBe(IN_ALL);
  });
});
