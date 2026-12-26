import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { acting, rowsOf } from "#tests/helpers/cases/acting.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";

/** cl-rp1's cases 13, 26, 53 and 54 of slice-031h2, marked P: real processes that start on one record. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const aHome = () => folderPathSchema.parse(tempFolder("shared-cases-"));
const TWENTY = Array.from({ length: 20 }, (_, at) => at);
const ONE = { most: 1, least: 1 };

describe("13: the package loaded twice in one process, as Vitest does for two projects", () => {
  it("has one answer, and its workers taken once", async () => {
    // Arrange
    const home = aHome();
    const its = acting(home, [
      { does: "asks-twice", asked: { most: 1, least: 1 } },
      { does: "stays" },
    ]);

    // Act
    const had = await its.had("asks-twice");

    // Assert
    const running = needsOnNode({ home, checked: CHECKED }).record.running();
    expect(had).toEqual([1, 1]);
    expect(running.flatMap(({ suites }) => suites.map(({ workers }) => workers.length))).toEqual([
      1,
    ]);
  });
});

describe("26: twenty suites at once, with no folder there", () => {
  it("make one record, with one `made`, and all twenty rows", async () => {
    // Arrange
    const home = aHome();
    const at = Date.now() + 3000;
    const all = TWENTY.map(() =>
      acting(home, [
        { does: "opens-at", at },
        { does: "asks", asked: ONE },
        { does: "waits", ms: 200 },
      ]),
    );

    // Act
    const had = await Promise.all(all.map((each) => each.had("asks")));

    // Assert
    const [made] = rowsOf(home, "select count(*) as many from changes where what = 'made'");
    const [suites] = rowsOf(home, "select count(*) as many from suites");
    expect(had).toEqual(TWENTY.map(() => 1));
    expect([made, suites]).toEqual([{ many: 1 }, { many: 20 }]);
  });
});

describe("53: a file that's held", () => {
  it("is held still, by another process's look, once every method was called and what's left was collected", async () => {
    // Arrange
    const home = aHome();
    const its = acting(home, [
      { does: "asks", asked: ONE },
      { does: "every-method" },
      { does: "collects" },
      { does: "waits", ms: 50 },
      { does: "collects" },
      { does: "stays" },
    ]);

    // Act
    await its.had("stays");

    // Assert
    const living = needsOnNode({ home, checked: CHECKED }).life.living();
    expect(living.map(({ pid }) => pid)).toEqual([its.child.pid]);
  });
});

describe("54: somebody who looks whether files are held, all the time", () => {
  it("stops nobody from locking its own", async () => {
    // Arrange
    const home = aHome();
    const looks = [1, 2, 3].map(() => acting(home, [{ does: "looks-on" }]));
    await Promise.all(looks.map((each) => each.begun("looks-on")));

    // Act
    const all = [1, 2].map(() => acting(home, [{ does: "holds", many: 300 }]));
    const had = await Promise.all(all.map((each) => each.had("holds")));

    // Assert
    expect(had).toEqual([300, 300]);
  });
});
