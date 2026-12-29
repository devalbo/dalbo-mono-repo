import { once } from "node:events";
import { dirname } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import {
  askingUnder,
  momentUnder,
  openUnder,
  resetUnderHome,
} from "#tests/helpers/anotherProcess.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER, wellIn } from "#tests/helpers/reset/broken.ts";
import { reset } from "#tests/helpers/reset/resetting.ts";

/** A reset beside a process that has the record open, but runs no suite, so the look at who's running doesn't see it (slice-031h6). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const homeOf = ({ folder }: Places) => folderPathSchema.parse(dirname(dirname(folder)));

describe("a process that has had the record open since before", () => {
  it.each([
    ["well", () => {}],
    ["torn", HARMED["torn from its seventh page"]],
  ])(
    "starts its suite in the new one, beside a newcomer, no worker given twice: %s",
    async (_name, harm) => {
      // Arrange
      const places = homeWithRecord();
      const old = await openUnder(homeOf(places));
      harm(places);
      await resetUnderHome(homeOf(places));

      // Act
      old.child.kill("SIGUSR2");
      await once(old.child.stdout, "data");
      await askingUnder(homeOf(places), "stays");

      // Assert
      const taken = rowsOf(
        homeOf(places),
        "select count(distinct suite) as suites, count(*) = count(distinct worker) as once from workers",
      );
      expect(taken).toStrictEqual([{ suites: 2, once: 1 }]);
      expect(wellIn(places)).toMatchObject({ integrity_check: "ok" });
    },
  );
});

describe("a file that had to be cut, and that another holds still", () => {
  it.each(Object.entries(NOT_WRITTEN_OVER))(
    "is busy, with its copy named; nobody gets a worker meanwhile, and run again it's put right: %s",
    async (_name, harm) => {
      // Arrange
      const places = homeWithRecord();
      const holder = await openUnder(homeOf(places));
      harm(places);

      // Act
      const ended = await reset(places);
      const newcomer = await momentUnder(homeOf(places));
      holder.child.kill("SIGUSR2");
      await holder.closed;
      const again = await resetUnderHome(homeOf(places));
      const after = await momentUnder(homeOf(places));

      // Assert
      expect(ended).toStrictEqual({ is: "record-busy", aside: "put-aside/2026-12-24T15-00-00Z" });
      expect(newcomer).toStrictEqual({ said: "", exit: 1 });
      expect(holder.child.exitCode).toBe(1);
      expect([again.exit, after.exit]).toStrictEqual([0, 0]);
      expect(wellIn(places)).toMatchObject({ integrity_check: "ok" });
    },
  );
});
