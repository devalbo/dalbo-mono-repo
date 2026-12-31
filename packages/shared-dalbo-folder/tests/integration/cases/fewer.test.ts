import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { acting } from "#tests/helpers/cases/acting.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { aHomeUnset } from "#tests/helpers/underHome.ts";

/** Suites that need fewer as they wait, as real processes on one record (slice-031h4): 13 workers, 9 at the most for one. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("two long suites that ask in the same moment", () => {
  it("both start, the first asked with 9 and the other with its least, and never over 13", async () => {
    // Arrange
    const home = aHomeUnset();
    const at = Date.now() + 2000;
    const both = [1, 2].map(() =>
      acting(
        home,
        [
          { does: "opens-at", at },
          { does: "asks", asked: { patienceMs: 2000 } },
          { does: "stays" },
        ],
        null,
        14,
      ),
    );

    // Act
    await Promise.all(both.map((each) => each.had("asks")));

    // Assert
    expect(rowsOf(home, "select had, least, most from suites order by asked")).toStrictEqual([
      { had: 9, least: 9, most: 13 },
      { had: 4, least: 4, most: 13 },
    ]);
    expect(rowsOf(home, "select max(used) as used from changes")).toStrictEqual([{ used: 13 }]);
  });
});

describe("a long suite that's killed as it waits", () => {
  it("has 9 kept for it till then, and they're free again after", async () => {
    // Arrange
    const home = aHomeUnset();
    const holds = acting(home, [{ does: "asks" }, { does: "stays" }], null, 14);
    await holds.had("asks");
    const waits = acting(home, [{ does: "asks", asked: { patienceMs: 60_000 } }], null, 14);
    const its = "select least, had from suites where startedAt is null order by asked";
    await vi.waitFor(
      () => {
        expect(rowsOf(home, its)).toStrictEqual([{ least: 9, had: null }]);
      },
      { timeout: 20_000 },
    );
    const small = acting(
      home,
      [{ does: "asks", asked: { most: 1, least: 1 } }, { does: "stays" }],
      null,
      14,
    );
    await vi.waitFor(
      () => {
        expect(rowsOf(home, its)).toStrictEqual([
          { least: 9, had: null },
          { least: 1, had: null },
        ]);
      },
      { timeout: 20_000 },
    );

    // Act
    waits.child.kill("SIGKILL");
    const had = await small.had("asks");

    // Assert
    expect(had).toBe(1);
  });
});
