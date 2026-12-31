import { readFileSync, writeFileSync } from "node:fs";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { placesIn } from "#src/node/places.ts";
import { SHARED_TABLES } from "#src/sharedRecord.contract.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { byHand, byHandUnheld, rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/** cl-rp1's cases 21, 28 to 32, 35 and 36 of slice-031h2 on the real record, changed by hand with SQLite alone. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const looked = (home: ReturnType<typeof aHome>) => needsOnNode({ home, checked: CHECKED });
/** A home where one suite has its 13 workers, and stays. */
const withOne = async () => {
  const home = aHome();
  const its = acting(home, [{ does: "asks" }, { does: "stays" }], null, 14);
  await its.had("stays");
  return { home, its };
};

/** Another suite, once it has its row and waits. */
const waitingIn = async (home: ReturnType<typeof aHome>) => {
  const waits = acting(
    home,
    [
      { does: "asks", asked: { package: "next" } },
      { does: "waits", ms: 500 },
    ],
    null,
    14,
  );
  await vi.waitFor(
    () => {
      expect(rowsOf(home, "select * from suites")).toHaveLength(2);
    },
    { timeout: 20_000 },
  );
  return waits;
};

describe("28: a newer format's column and table, with values in", () => {
  it("are left by an older format's changes, in the rows it changed too", async () => {
    // Arrange
    const { home, its } = await withOne();
    const waits = await waitingIn(home);
    byHand(
      home,
      `alter table suites add column cost integer; update suites set cost = 7;
       create table reservations (who text) strict; insert into reservations values ('cl-rp1')`,
    );

    // Act
    its.child.kill("SIGKILL");
    await waits.had("asks");

    // Assert
    expect(rowsOf(home, "select cost, ended, had from suites order by asked")).toStrictEqual([
      { cost: 7, ended: "gone", had: 13 },
      { cost: 7, ended: null, had: 13 },
    ]);
    expect(rowsOf(home, "select who from reservations")).toStrictEqual([{ who: "cl-rp1" }]);
  });
});

describe("29: a record that allows no format under 2", () => {
  it("refuses a dalbo of format 1, says which folder's to update, and isn't changed", async () => {
    // Arrange
    const { home } = await withOne();
    byHand(home, "update record_format set format = 2, oldestAllowed = 2");
    const before = rowsOf(home, "select * from changes");

    // Act
    const refused = acting(home, [{ does: "asks" }], null, 14).had("asks");

    // Assert
    await expect(refused).rejects.toThrow(process.cwd());
    expect(rowsOf(home, "select * from changes")).toStrictEqual(before);
  });
});

describe("30 and 31: workers that aren't anybody's", () => {
  it("30: one written twice is refused by SQLite", async () => {
    // Arrange
    const { home } = await withOne();

    // Act
    const twice = () => {
      byHand(home, "insert into workers (worker, suite) select 1, id from suites");
    };

    // Assert
    expect(twice).toThrow(/UNIQUE constraint failed: workers.worker/u);
  });

  it.each([
    ["a worker whose suite isn't there", "delete from suites"],
    ["a suite whose run isn't there", "delete from check_runs"],
  ])("31: %s is freed by the next change", async (_what, sql) => {
    // Arrange
    const { home, its } = await withOne();
    its.child.kill("SIGKILL");
    await its.ended;
    byHandUnheld(home, sql);

    // Act
    const had = await acting(home, [{ does: "asks" }], 20, 14).had("asks");

    // Assert
    expect(had).toBe(13);
  });
});

describe("32: the tables", () => {
  it("have their schemas' columns", async () => {
    // Arrange
    const { home } = await withOne();
    const names = Object.keys(SHARED_TABLES);

    // Act
    const columns = names.map((name) =>
      rowsOf(home, `select name from pragma_table_info('${name}')`).map(
        ({ name: column }) => column,
      ),
    );

    // Assert
    expect(columns.map((each) => new Set(each))).toStrictEqual(
      Object.values(SHARED_TABLES).map(({ shape }) => new Set(Object.keys(shape))),
    );
  });

  it.each([
    ["check_runs", "update check_runs set since = 'yesterday'"],
    ["suites", "update suites set most = 0"],
    ["workers", "update workers set doingSince = 'now'"],
    ["record_format", "update record_format set format = 0"],
    ["changes", "update changes set at = 'now'"],
  ])("name the file and the table of a row put in wrong: %s", async (table, sql) => {
    // Arrange
    const { home } = await withOne();
    byHand(home, sql);

    // Act
    const reads = () => {
      const needs = looked(home);
      needs.record.running();
      needs.lastChange();
    };

    // Assert
    expect(reads).toThrow(placesIn(home).record);
    expect(reads).toThrow(table);
  });
});

describe("35: `select * from who_has_what`", () => {
  it("has a row a worker, and a row for a suite that waits", async () => {
    // Arrange
    const { home } = await withOne();
    await waitingIn(home);

    // Act
    const rows = rowsOf(home, "select * from who_has_what");

    // Assert
    expect(rows.map(({ worker }) => worker)).toStrictEqual([
      ...Array.from({ length: 13 }, (_, at) => at + 1),
      null,
    ]);
    expect(rows.at(-1)).toMatchObject({ package: "next" });
    expect(rows.slice(0, 1).map((row) => Object.keys(row))).toStrictEqual([
      expect.arrayContaining(["who", "command", "purpose", "package", "tests", "doing"]),
    ]);
  });
});

describe("21 and 36: the settings and the view, as files", () => {
  it("21: a setting it doesn't know is said, and the suite starts", async () => {
    // Arrange
    const home = aHome();
    const { settings } = placesIn(home);
    writeFileSync(
      settings,
      JSON.stringify({ pool: { coresPercent: 50, maxWorkersPerSuite: 7, fromLater: 1 } }),
    );
    const its = acting(home, [{ does: "asks" }], null, 14);

    // Act
    const had = await its.had("asks");
    await its.ended;

    // Assert
    expect(had).toBe(7);
    expect(its.wrong.join("")).toContain("fromLater");
  });

  it("36: the view is the record's last change, an older one isn't, and one that can't be read is none", async () => {
    // Arrange
    const home = aHome();
    const { view } = placesIn(home);
    await acting(home, [{ does: "runs" }], null, 14).ended;
    const older = readFileSync(view, "utf8");
    await acting(home, [{ does: "asks" }], null, 14).ended;
    const { lastChange, viewShows } = looked(home);

    // Act
    const now = viewShows();
    writeFileSync(view, older);
    const then = viewShows();
    writeFileSync(view, "{");
    const none = viewShows();

    // Assert
    expect(now).toStrictEqual(lastChange());
    expect(then?.number).toBeLessThan(lastChange().number);
    expect(none).toBeNull();
  });
});
