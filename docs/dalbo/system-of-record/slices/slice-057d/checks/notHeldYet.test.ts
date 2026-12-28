import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { poolWorkspaceSchema } from "#src/machine.contract.ts";
import { lifeInFiles } from "#src/node/life.ts";
import { placesIn } from "#src/node/places.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { Living } from "#src/sharedDalboFolder.contract.ts";
import { suiteStarted } from "#src/open/suiteStarting.ts";
import { another, asking, ME } from "#tests/helpers/asking.ts";
import { CHECK } from "#tests/helpers/cases/processes.ts";
import { aFolder, newId } from "#tests/helpers/lifeFolder.ts";
import { machineInMemory, processOn } from "#tests/helpers/machineInMemory.ts";
import { aHome, byHand, change, homeWithOne, opened } from "#tests/helpers/recordOnDisk.ts";
import { having, runOf, upTo } from "#tests/helpers/rows.ts";

/** What slice-057d's review found that no test held, by faults put in on purpose: who gets workers, who's alive, and what's freed. */

describe("a suite that waits", () => {
  it("says it's alive at each look, so nobody else that waits ends it", () => {
    // Arrange
    const machine = machineInMemory();
    const other = another(machine, 13);
    const kept: Living["keptAt"][] = [];
    machine.life.at(119, () => {
      const mine = machine.life.living().filter(({ pid }) => pid === ME);
      kept.push(...mine.map(({ keptAt }) => keptAt));
    });
    machine.life.at(130, () => {
      machine.life.goes(other);
    });
    const needs = processOn(machine, ME);
    const began = needs.now();

    // Act
    suiteStarted(needs, asking());

    // Assert
    expect(kept.map((at) => Date.parse(at) - Date.parse(began))).toEqual([118_000]);
  });

  it("takes away what the dead left as it starts", () => {
    // Arrange
    const needs = processOn(machineInMemory(), ME);
    const clearDead = vi.fn<typeof needs.life.clearDead>();

    // Act
    suiteStarted({ ...needs, life: { ...needs.life, clearDead } }, asking());

    // Assert
    expect(clearDead).toHaveBeenCalledTimes(1);
  });
});

describe("a suite that waits with others", () => {
  it("leaves another project's what the first of them needs, and not the last", () => {
    // Arrange
    const machine = machineInMemory();
    const workspace = poolWorkspaceSchema.parse("bfg-mono-repo");
    for (const [asked, least] of [
      [1, 3],
      [2, 5],
    ] as const) {
      const its = { pid: asked, asked, least, workspaceMost: 5, startedAt: null, had: null };
      const { run, suites } = having(runOf({ pid: asked, workspace }), [], its);
      for (const { suite } of suites) {
        machine.record.apply({ run, suite, ended: [] }, machine.life.now());
        machine.life.holds(suite.id, asked, true);
      }
    }

    // Act
    const { workers } = suiteStarted(processOn(machine, ME), asking({ least: 1 }));

    // Assert
    expect(workers).toEqual(upTo(10));
  });

  it("says one it ended was abandoned, though the record was busy long after", () => {
    // Arrange
    const machine = machineInMemory();
    const other = another(machine, 13);
    const third = another(machine, 0, { startedAt: null, had: null });
    machine.life.stops(other);
    machine.life.at(100, () => {
      machine.stopsInChange(third);
    });

    // Act
    suiteStarted(processOn(machine, ME), asking());

    // Assert
    expect(machine.ended()).toEqual([other, third]);
    expect(machine.record.suites.get(other)?.ended).toBe("abandoned");
  });
});

describe("a run and its suite in one process", () => {
  it("have the view's second counted once", () => {
    // Arrange
    const needs = processOn(machineInMemory(), ME);
    const eachSecond = vi.fn(needs.eachSecond);
    const shared = openSharedDalboFolder({ ...needs, eachSecond });
    const run = shared.checkRunStarting(CHECK);

    // Act
    shared.suiteStarting(asking({ run }));

    // Assert
    expect(eachSecond).toHaveBeenCalledTimes(3);
  });
});

describe("the next change", () => {
  it("frees the workers of a suite whose run has ended", () => {
    // Arrange
    const places = homeWithOne();
    byHand(places, shownWords("update check_runs set endedAt = since"));

    // Act
    change(places, { ended: [] });

    // Assert
    expect(byHand(places, shownWords("select 1"), shownWords("select * from workers"))).toEqual([]);
  });

  it("is refused where a newer dalbo closed the record while this one had it open", () => {
    // Arrange
    const places = aHome();
    const { record } = opened(places);
    byHand(places, shownWords("update record_format set format = 2, oldestAllowed = 2"));

    // Act
    const changing = () => record.atOnce(() => ({ changes: { ended: [] }, answer: null }));

    // Assert
    expect(changing).toThrow("needs a dalbo that knows format 2");
  });
});

describe("the file of a process that isn't one of ours", () => {
  it("stays where we may not signal it", () => {
    // Arrange
    const { life, running } = aFolder();
    const theirs = join(running, `${newId()}.999999`);
    writeFileSync(theirs, "");
    const kill = vi.spyOn(process, "kill").mockImplementation(() => {
      throw Object.assign(new Error("not permitted"), { code: "EPERM" });
    });
    onTestFinished(() => {
      kill.mockRestore();
    });

    // Act
    life.clearDead();

    // Assert
    expect(existsSync(theirs)).toBe(true);
  });

  it("stays while somebody holds it, though that process is gone", () => {
    // Arrange
    const { life, home, running } = aFolder();
    const id = newId();
    lifeInFiles(placesIn(home), 999_999, () => {}).hold(id);

    // Act
    life.clearDead();

    // Assert
    expect(existsSync(join(running, `${id}.999999`))).toBe(true);
  });
});
