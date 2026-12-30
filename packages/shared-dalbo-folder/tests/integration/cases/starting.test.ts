import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";

/** cl-rp1's cases 11, 13, 26, 53 and 54 of slice-031h2, marked P: real processes that start on one record. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const aHome = () => folderPathSchema.parse(tempFolder("shared-cases-"));
const TWENTY = Array.from({ length: 20 }, (_, at) => at);
const ONE = { most: 1, least: 1 };

describe("13: the package loaded twice in one process, as Vitest does for two projects", () => {
  it("has one answer, and its workers taken once", async () => {
    // Arrange
    const home = aHome();
    const its = acting(
      home,
      [{ does: "asks-twice", asked: { most: 1, least: 1 } }, { does: "stays" }],
      null,
      14,
    );

    // Act
    const had = await its.had("asks-twice");

    // Assert
    const running = needsOnNode({ home, checked: CHECKED }).record.running();
    expect(had).toStrictEqual([1, 1]);
    expect(
      running.flatMap(({ suites }) => suites.map(({ workers }) => workers.length)),
    ).toStrictEqual([1]);
  });
});

describe("26: twenty suites at once, with no folder there", () => {
  it("make one record, with one `made`, and all twenty rows", async () => {
    // Arrange
    const home = aHome();
    const at = Date.now() + 3000;
    const all = TWENTY.map(() =>
      acting(
        home,
        [
          { does: "opens-at", at },
          { does: "asks", asked: ONE },
          { does: "waits", ms: 200 },
        ],
        null,
        14,
      ),
    );

    // Act
    const had = await Promise.all(all.map((each) => each.had("asks")));

    // Assert
    const [made] = rowsOf(home, "select count(*) as many from changes where what = 'made'");
    const [suites] = rowsOf(home, "select count(*) as many from suites");
    expect(had).toStrictEqual(TWENTY.map(() => 1));
    expect([made, suites]).toStrictEqual([{ many: 1 }, { many: 20 }]);
  });
});

/**
 * Each that started on workers one ahead of it was waiting for. Another may start in the same moment as one ahead, where that one's
 * four are left; `used` has its own in it.
 */
const STARTED_ON_ANOTHERS = `select started.suite from changes started
  left join changes mine on mine.suite = started.suite and mine.what = 'asked'
  where started.what = 'started' and started.used + 4 * (
    select count(*) from changes ahead where ahead.what = 'asked' and ahead.number < coalesce(mine.number, started.number)
      and not exists (select 1 from changes its where its.what = 'started' and its.suite = ahead.suite and its.number < started.number)
  ) > started."limit"`;

describe("11: ten suites that want four each, of thirteen", () => {
  it("by `changes` alone, never pass the limit, and each has its turn, on nothing one ahead of it needs", async () => {
    // Arrange
    const home = aHome();
    const all = TWENTY.slice(0, 10).map(() =>
      acting(
        home,
        [
          { does: "asks", asked: { most: 4, least: 4, typed: 1 } },
          { does: "waits", ms: 200 },
        ],
        20,
        14,
      ),
    );

    // Act
    await Promise.all(all.map((each) => each.had("waits")));

    // Assert
    const [seen] = rowsOf(
      home,
      `select max(used) as most, sum(what = 'started') as started, sum(what = 'asked') > 3 as waited, count(distinct suite) as suites from changes`,
    );
    expect(seen).toStrictEqual({ most: 12, started: 10, waited: 1, suites: 10 });
    expect(rowsOf(home, STARTED_ON_ANOTHERS)).toStrictEqual([]);
  });
});

describe("53: a file that's held", () => {
  it("is held still, by another process's look, once every method was called and what's left was collected", async () => {
    // Arrange
    const home = aHome();
    const its = acting(
      home,
      [
        { does: "asks", asked: ONE },
        { does: "every-method" },
        { does: "collects" },
        { does: "waits", ms: 50 },
        { does: "collects" },
        { does: "stays" },
      ],
      null,
      14,
    );

    // Act
    await its.had("stays");

    // Assert
    const living = needsOnNode({ home, checked: CHECKED }).life.living();
    expect(living.map(({ pid }) => pid)).toStrictEqual([its.child.pid]);
  });
});

describe("54: somebody who looks whether files are held, all the time", () => {
  it("stops nobody from locking its own", async () => {
    // Arrange
    const home = aHome();
    const looks = [1, 2, 3].map(() => acting(home, [{ does: "looks-on" }], null, 14));
    await Promise.all(looks.map((each) => each.begun("looks-on")));

    // Act
    const all = [1, 2].map(() => acting(home, [{ does: "holds", many: 300 }], null, 14));
    const had = await Promise.all(all.map((each) => each.had("holds")));

    // Assert
    expect(had).toStrictEqual([300, 300]);
  });
});
