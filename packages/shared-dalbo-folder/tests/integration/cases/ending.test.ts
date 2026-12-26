import { spawn } from "node:child_process";
import { readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as after } from "node:timers/promises";
import { endsWithSuite, PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { checkRunIdSchema } from "#src/sharedRecord.contract.ts";
import { type Acting, acting, isHeld, rowsOf } from "#tests/helpers/cases/acting.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";

/**
 * cl-rp1's cases 27, 43 to 45 and 49 of slice-031h2: real processes that are killed, or stopped, or never let their loop turn.
 * Whoever waits looks as many times as it would, 20 ms apart in place of a second.
 */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const aHome = () => folderPathSchema.parse(tempFolder("shared-cases-"));
const LOOKS = 20;
/** Once it has the record and has been stopped: nobody else can begin a change. */
const stoppedInside = async (home: ReturnType<typeof aHome>, its: Pick<Acting, "begun">) => {
  await its.begun("stops-inside-next");
  await vi.waitFor(
    () => {
      expect(isHeld(home)).toBe(true);
    },
    { timeout: 20_000 },
  );
};

describe("43: one that's there and does nothing", () => {
  it.each<{ readonly how: "SIGSTOP" | "spins" }>([{ how: "SIGSTOP" }, { how: "spins" }])(
    "is ended, and the one that waits starts: $how",
    async ({ how }) => {
      // Arrange
      const home = aHome();
      const stuck = acting(home, [
        { does: "asks", asked: { package: "stuck" } },
        { does: how === "spins" ? "spins" : "stays" },
      ]);
      await stuck.begun(how === "spins" ? "spins" : "stays");
      if (how === "SIGSTOP") stuck.child.kill("SIGSTOP");

      // Act
      const had = await acting(home, [{ does: "asks" }], LOOKS).had("asks");
      await stuck.ended;

      // Assert
      expect([had, stuck.child.signalCode]).toEqual([13, "SIGKILL"]);
      expect(rowsOf(home, "select ended from suites where package = 'stuck'")).toEqual([
        { ended: "abandoned" },
      ]);
    },
  );
});

describe("44: one stopped inside a change", () => {
  it("is found by its file with no row of its own yet, ended, and the next change goes in", async () => {
    // Arrange
    const home = aHome();
    const stuck = acting(home, [
      { does: "stops-inside-next" },
      { does: "asks", asked: { package: "stuck" } },
    ]);
    await stoppedInside(home, stuck);

    // Act
    const had = await acting(home, [{ does: "asks" }], LOOKS).had("asks");
    await stuck.ended;

    // Assert
    expect([had, stuck.child.signalCode]).toEqual([13, "SIGKILL"]);
    expect(rowsOf(home, "select package from suites")).toEqual([{ package: "dalbo" }]);
  });

  it("is found the same in a later change, with its row", async () => {
    // Arrange
    const home = aHome();
    const stuck = acting(home, [
      { does: "asks", asked: { package: "stuck" } },
      { does: "stops-inside-next" },
      { does: "runs" },
    ]);
    await stuck.begun("runs");
    await stoppedInside(home, stuck);

    // Act
    const had = await acting(home, [{ does: "asks" }], LOOKS).had("asks");
    await stuck.ended;

    // Assert
    expect([had, stuck.child.signalCode]).toEqual([13, "SIGKILL"]);
    expect(rowsOf(home, "select package, ended from suites order by asked")).toEqual([
      { package: "stuck", ended: "abandoned" },
      { package: "dalbo", ended: null },
    ]);
  });
});

describe("45: a run's command, killed", () => {
  it("has its suites ended at the next look, not after two minutes", async () => {
    // Arrange
    const home = aHome();
    const command = acting(home, [{ does: "runs" }, { does: "stays" }]);
    const run = checkRunIdSchema.parse(await command.had("runs"));
    const suite = acting(home, [{ does: "asks", asked: { run } }, { does: "stays" }]);
    await suite.had("stays");
    const waits = acting(home, [{ does: "asks", asked: { package: "next" } }]);
    await waits.begun("asks");

    // Act
    const killedAt = Date.now();
    command.child.kill("SIGKILL");
    await waits.had("asks");
    await suite.ended;

    // Assert
    expect(Date.now() - killedAt).toBeLessThan(30_000);
    expect(suite.child.signalCode).toBe("SIGKILL");
  });
});

describe("49: a dead suite whose number another program has now", () => {
  it("has its workers freed, and that program is never touched", async () => {
    // Arrange
    const home = aHome();
    const other = endsWithSuite(spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"]));
    onTestFinished(() => void other.kill("SIGKILL"));
    const dead = acting(home, [{ does: "asks" }, { does: "stays" }]);
    await dead.had("stays");
    dead.child.kill("SIGKILL");
    await dead.ended;
    const { running } = placesIn(home);
    const file =
      readdirSync(running).find((each) => each.endsWith(`.${String(dead.child.pid)}`)) ?? "";
    renameSync(join(running, file), join(running, file.replace(/\d+$/u, String(other.pid))));

    // Act
    const had = await acting(home, [{ does: "asks" }], LOOKS).had("asks");

    // Assert
    expect(had).toBe(13);
    expect([other.exitCode, other.signalCode]).toEqual([null, null]);
  });
});

/** Killed `ms` into changes that go on and on; what the record then is, read by nothing of the package's, and by it. */
const killedAfter = async (ms: (typeof MOMENTS)[number]) => {
  const home = aHome();
  const its = acting(home, [{ does: "changes-on" }]);
  await its.begun("changes-on");
  await vi.waitFor(() => {
    expect(rowsOf(home, "select number from changes").length).toBeGreaterThan(4);
  });
  await after(ms);
  its.child.kill("SIGKILL");
  await its.ended;
  const going = rowsOf(
    home,
    "select count(*) as workers, count(distinct suites.id) as suites, count(distinct run) as runs from suites left join workers on suite = suites.id where endedAt is null",
  );
  const [last] = rowsOf(home, "select number from changes order by number desc limit 1");
  const needs = needsOnNode({ home, checked: CHECKED });
  return {
    how: its.child.signalCode,
    going,
    agrees: last?.["number"] === needs.lastChange().number,
    read: needs.record.running().map(({ suites }) => suites.map(({ workers }) => workers.length)),
  };
};
const MOMENTS = Array.from({ length: 24 }, (_, each) => 5 + each * 3);

describe("27: killed at any step of a change", () => {
  it("leaves the record as it was before it or as after, and the last change agrees", async () => {
    // Arrange
    const whole = {
      how: "SIGKILL",
      going: [{ workers: 13, suites: 1, runs: 1 }],
      agrees: true,
      read: [[13]],
    };

    // Act
    const seen = [];
    for (const ms of MOMENTS) seen.push(await killedAfter(ms));

    // Assert
    expect(seen).toEqual(MOMENTS.map(() => whole));
  });
});
