import { readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { type FolderPath, placesIn } from "#src/node/places.ts";
import { checkRunIdSchema } from "#src/sharedRecord.contract.ts";
import { isHeld, rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { type Acting, acting } from "#tests/helpers/cases/acting.ts";
import { idling } from "#tests/helpers/anotherProcess.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/**
 * cl-rp1's cases 43 to 45 and 49 of slice-031h2: real processes that are killed, or stopped, or never let their loop turn.
 * Whoever waits looks as many times as it would, 20 ms apart in place of a second.
 */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const LOOKS = 20;
/** Once it has the record and has been stopped: nobody else can begin a change. */
const stoppedInside = async (home: FolderPath, its: Pick<Acting, "begun">) => {
  await its.begun("stops-inside-next");
  await vi.waitFor(
    () => {
      expect(isHeld(home)).toBe(true);
    },
    { timeout: 20_000 },
  );
};

/** One that has its workers and does nothing more: stopped, or with a loop that never turns again. */
const stuckIn = async (home: FolderPath, how: "SIGSTOP" | "spins") => {
  const does = how === "spins" ? "spins" : "stays";
  const stuck = acting(home, [{ does: "asks", asked: { package: "stuck" } }, { does }], null, 14);
  await stuck.begun(does);
  if (how === "SIGSTOP") stuck.child.kill(how);
  return stuck;
};
/** The file a process that had workers left there, by its number. */
const leftBy = (running: FolderPath, pid: Acting["child"]["pid"]) =>
  readdirSync(running).find((each) => each.endsWith(`.${String(pid)}`)) ?? "";

describe("43: one that's there and does nothing", () => {
  it.each<{ readonly how: "SIGSTOP" | "spins" }>([{ how: "SIGSTOP" }, { how: "spins" }])(
    "is ended, and the one that waits starts: $how",
    async ({ how }) => {
      // Arrange
      const home = aHome();
      const stuck = await stuckIn(home, how);

      // Act
      const had = await acting(home, [{ does: "asks" }], LOOKS, 14).had("asks");
      await stuck.ended;

      // Assert
      expect([had, stuck.child.signalCode]).toStrictEqual([13, "SIGKILL"]);
      expect(rowsOf(home, "select ended from suites where package = 'stuck'")).toStrictEqual([
        { ended: "abandoned" },
      ]);
    },
  );
});

describe("44: one stopped inside a change", () => {
  it("is found by its file with no row of its own yet, ended, and the next change goes in", async () => {
    // Arrange
    const home = aHome();
    const stuck = acting(
      home,
      [{ does: "stops-inside-next" }, { does: "asks", asked: { package: "stuck" } }],
      null,
      14,
    );
    await stoppedInside(home, stuck);

    // Act
    const had = await acting(home, [{ does: "asks" }], LOOKS, 14).had("asks");
    await stuck.ended;

    // Assert
    expect([had, stuck.child.signalCode]).toStrictEqual([13, "SIGKILL"]);
    expect(rowsOf(home, "select package from suites")).toStrictEqual([{ package: "dalbo" }]);
  });
});

describe("44: one stopped inside a later change", () => {
  it("is found the same in a later change, with its row", async () => {
    // Arrange
    const home = aHome();
    const stuck = acting(
      home,
      [
        { does: "asks", asked: { package: "stuck" } },
        { does: "stops-inside-next" },
        { does: "runs" },
      ],
      null,
      14,
    );
    await stuck.begun("runs");
    await stoppedInside(home, stuck);

    // Act
    const had = await acting(home, [{ does: "asks" }, { does: "stays" }], LOOKS, 14).had("asks");
    await stuck.ended;

    // Assert
    expect([had, stuck.child.signalCode]).toStrictEqual([13, "SIGKILL"]);
    expect(rowsOf(home, "select package, ended from suites order by asked")).toStrictEqual([
      { package: "stuck", ended: "abandoned" },
      { package: "dalbo", ended: null },
    ]);
  });
});

describe("45: a run's command, killed", () => {
  it("has its suites ended at the next look, not after two minutes", async () => {
    // Arrange
    const home = aHome();
    const command = acting(home, [{ does: "runs" }, { does: "stays" }], null, 14);
    const said = await command.had("runs");
    const run = checkRunIdSchema.parse(said);
    const suite = acting(home, [{ does: "asks", asked: { run } }, { does: "stays" }], null, 14);
    await suite.had("stays");
    const waits = acting(home, [{ does: "asks", asked: { package: "next" } }], null, 14);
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
    const other = idling();
    const dead = acting(home, [{ does: "asks" }, { does: "stays" }], null, 14);
    await dead.had("stays");
    dead.child.kill("SIGKILL");
    await dead.ended;
    const { running } = placesIn(home);
    const file = leftBy(running, dead.child.pid);
    renameSync(join(running, file), join(running, file.replace(/\d+$/u, String(other.pid))));

    // Act
    const had = await acting(home, [{ does: "asks" }], LOOKS, 14).had("asks");

    // Assert
    expect(had).toBe(13);
    expect([other.exitCode, other.signalCode]).toStrictEqual([null, null]);
  });
});
