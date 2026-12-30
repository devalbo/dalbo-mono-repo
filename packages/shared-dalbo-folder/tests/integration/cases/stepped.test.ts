import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { freePort } from "#tests/helpers/cases/freePort.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { madeUpRepo, RAN } from "#tests/helpers/cases/madeUpRepo.ts";
import { CORES, IN_ALL, suiteIn, textAt } from "#tests/helpers/cases/realSuites.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/** cl-rp1's case 58 of slice-031h2, marked P: a real Vitest stopped at a breakpoint nobody comes to. */

/** 120 looks at this are 36 s, over three times what's between two keepalives. */
const LOOKS_EVERY_MS: Wait = 300;

describe("58: started with --inspect-brk, and paused, with another waiting", () => {
  it(
    "is still there after one that makes no progress has been ended",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const [home, { made }] = [aHome(), madeUpRepo()];
      const port = await freePort();
      const inspect = `--inspect-brk=127.0.0.1:${port}`;
      const paused = suiteIn(home, made, ["run", "one", inspect, "--no-file-parallelism"], {});
      await vi.waitFor(
        () => {
          expect(paused.wrote()).toContain("Debugger listening");
        },
        { timeout: 30_000 },
      );
      const rest = { most: IN_ALL - 1, least: IN_ALL - 1 };
      const idle = acting(home, [{ does: "asks", asked: rest }, { does: "stays" }], null, CORES);
      await idle.had("asks");

      // Act
      const waits = acting(home, [{ does: "asks", asked: rest }], LOOKS_EVERY_MS, CORES);
      const had = await waits.had("asks");

      // Assert
      const how = rowsOf(home, "select package, had, watching, ended from suites order by asked");
      expect(had).toBe(IN_ALL - 1);
      expect(how.slice(0, 2)).toStrictEqual([
        { package: "made", had: 1, watching: 1, ended: null },
        { package: "dalbo", had: IN_ALL - 1, watching: 0, ended: "abandoned" },
      ]);
      expect([paused.child.exitCode, paused.child.signalCode]).toStrictEqual([null, null]);
      expect(textAt(made, RAN)).toBe("");
    },
  );
});
