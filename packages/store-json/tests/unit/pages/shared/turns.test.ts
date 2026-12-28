import { FILES, rowsFor, slowed, storeOf, wrongIn } from "./given.ts";
import { describe, expect, it } from "vitest";
import { everyPageOver, pagesMade, renderingOver } from "#tests/helpers/madeUp.ts";
import { everyPageShared } from "#src/pages/pagesShared.ts";
import { steppedClock } from "dalbo-facts/shared-test";

/** slice-033b, Design 1: a render that lets the lock go between its turns, turn by turn. */

describe("a render's turns", () => {
  it("take the lock once to read, then once a folder, pausing between them and not after the last", async () => {
    const rows = rowsFor(3, 2);
    const { ops, files } = storeOf(rows, "none");
    const clock = steppedClock();
    const { ports, taken, held } = renderingOver(ops, { clock });
    const { pages } = await everyPageShared(ports, FILES, false);
    expect(pages.map(({ found }) => found)).toEqual(pages.map(() => "written"));
    expect([taken(), clock.slept, held()]).toEqual([4, [30, 30], false]);
    expect(wrongIn(files, rows)).toEqual([]);
  });

  it("let go within a folder once the most it holds has passed, every page whole (case 3)", async () => {
    const rows = rowsFor(1, 5);
    const { ops, files } = storeOf(rows, "none");
    const clock = steppedClock();
    const { ports, taken } = renderingOver(slowed(ops, clock, 100), { clock });
    await everyPageShared(ports, FILES, false);
    expect([taken(), clock.slept.filter((ms) => ms === 30).length]).toEqual([4, 2]);
    expect(wrongIn(files, rows)).toEqual([]);
  });

  it("are one under a hold given, no pause, whatever the folders and however long (case 26)", async () => {
    const { ops } = storeOf(rowsFor(3, 2), "none");
    const clock = steppedClock();
    const { ports, taken } = renderingOver(slowed(ops, clock, 500), { clock, sharing: null });
    await everyPageShared(ports, FILES, false);
    expect([taken(), clock.slept.filter((ms) => ms !== 500)]).toEqual([2, []]);
  });
});

describe("a render's turns, its pages right already", () => {
  it("are none with every page right and no name: the lock taken once, nothing written (case 7)", async () => {
    const { ops, done } = storeOf(rowsFor(2, 2), "right");
    const clock = steppedClock();
    const { ports, taken } = renderingOver(ops, { clock });
    const { pages } = await everyPageShared(ports, FILES, false);
    expect([...new Set(pages.map(({ found }) => found))]).toStrictEqual(["current"]);
    expect([taken(), clock.slept]).toEqual([1, []]);
    expect(done.filter((each) => !/^(?:read|list) /u.test(each))).toEqual([]);
  });

  it("take out the name of a page stale and right already, the page not written (case 7)", async () => {
    const rows = rowsFor(1, 2);
    const { ops, files, done } = storeOf(rows, "right");
    const [first] = pagesMade(rows);
    files.set(FILES.pagesStale, `{"page":"${String(first?.page)}"}\n`);
    await everyPageOver(ops, false);
    expect(files.has(FILES.pagesStale)).toBe(false);
    expect(done.filter((each) => each.startsWith("writeWhole"))).toEqual([]);
  });
});
