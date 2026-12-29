import { dirname } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { askingUnder, resetUnderHome } from "#tests/helpers/anotherProcess.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER, wellIn } from "#tests/helpers/reset/broken.ts";
import { bytesIn } from "#tests/helpers/reset/resetting.ts";

/** `pnpm workers:reset` itself, beside real suites, each on a home made for the test (slice-031h6). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const homeOf = ({ folder }: Places) => folderPathSchema.parse(dirname(dirname(folder)));
const WAYS = [...Object.entries(HARMED), ...Object.entries(NOT_WRITTEN_OVER)];
const { "a table that's gone": noTable } = HARMED;
const { "not SQLite's": junk } = NOT_WRITTEN_OVER;

describe("the command", () => {
  it.each(WAYS)("puts it right, and a suite then starts: %s", async (_name, harm) => {
    // Arrange
    const places = homeWithRecord();
    harm(places);

    // Act
    const { exit, said } = await resetUnderHome(homeOf(places));

    // Assert
    expect({ exit, lines: said.trim().split("\n").length }).toStrictEqual({ exit: 0, lines: 3 });
    await askingUnder(homeOf(places), "stays");
    expect(rowsOf(homeOf(places), "select ended from suites")).toStrictEqual([{ ended: null }]);
  });
});

describe("the command, with others about", () => {
  it.each([
    ["no table", noTable],
    ["not SQLite's", junk],
  ])(
    "refuses beside a real suite, and puts it right once that has ended: %s",
    async (_name, harm) => {
      // Arrange
      const places = homeWithRecord();
      const suite = await askingUnder(homeOf(places), "stays");
      harm(places);
      const before = bytesIn(places.folder);

      // Act
      const beside = await resetUnderHome(homeOf(places));
      const during = bytesIn(places.folder);
      suite.child.kill("SIGKILL");
      await suite.closed;
      const after = await resetUnderHome(homeOf(places));

      // Assert
      expect(beside.exit).toBe(1);
      expect(beside.said).toContain(`process ${String(suite.child.pid)}`);
      expect(during).toStrictEqual(before);
      expect(after.exit).toBe(0);
    },
  );

  it("run twice at once does it once", async () => {
    // Arrange
    const places = homeWithRecord();
    noTable(places);

    // Act
    const both = await Promise.all([
      resetUnderHome(homeOf(places)),
      resetUnderHome(homeOf(places)),
    ]);

    // Assert
    expect(both.map(({ exit }) => exit)).toStrictEqual([0, 0]);
    expect(wellIn(places)).toStrictEqual({ integrity_check: "ok", changes: 1 });
  });
});
