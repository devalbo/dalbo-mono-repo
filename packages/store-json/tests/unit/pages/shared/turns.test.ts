import { FILES, rowsFor, slowed, storeOf, wrongIn } from "./given.ts";
import { describe, expect, it } from "vitest";
import { everyPageOver, pagesMade, renderingOver } from "#tests/helpers/madeUp.ts";
import { everyPageShared } from "#src/pages/pagesShared.ts";
import { steppedClock } from "dalbo-facts/shared-test";

/** slice-033b, Design 1: a render that lets the lock go between its turns, turn by turn. */

describe("a render's turns", () => {
  it("take the lock once to read, then once a folder, pausing between them and not after the last", async () => {
    // Arrange
    const rows = rowsFor(3, 2);
    const { ops, files } = storeOf(rows, "none");
    const clock = steppedClock(0);
    const { ports, taken, held } = renderingOver(ops, { clock });

    // Act
    const { pages } = await everyPageShared(ports, FILES, false);

    // Assert
    expect(pages.map(({ found }) => found)).toStrictEqual(pages.map(() => "written"));
    expect([taken(), clock.slept, held()]).toStrictEqual([4, [30, 30], false]);
    expect(wrongIn(files, rows)).toStrictEqual([]);
  });

  it("let go within a folder once the most it holds has passed, every page whole (case 3)", async () => {
    // Arrange
    const rows = rowsFor(1, 5);
    const { ops, files } = storeOf(rows, "none");
    const clock = steppedClock(0);
    const { ports, taken } = renderingOver(slowed(ops, clock, 100), { clock });

    // Act
    await everyPageShared(ports, FILES, false);

    // Assert
    expect([taken(), clock.slept.filter((ms) => ms === 30).length]).toStrictEqual([4, 2]);
    expect(wrongIn(files, rows)).toStrictEqual([]);
  });

  it("are one under a hold given, no pause, whatever the folders and however long (case 26)", async () => {
    // Arrange
    const { ops } = storeOf(rowsFor(3, 2), "none");
    const clock = steppedClock(0);
    const { ports, taken } = renderingOver(slowed(ops, clock, 500), { clock, sharing: null });

    // Act
    await everyPageShared(ports, FILES, false);

    // Assert
    expect([taken(), clock.slept.filter((ms) => ms !== 500)]).toStrictEqual([2, []]);
  });
});

describe("a render's turns, its pages right already", () => {
  it("are none with every page right and no name: the lock taken once, nothing written (case 7)", async () => {
    // Arrange
    const { ops, done } = storeOf(rowsFor(2, 2), "right");
    const clock = steppedClock(0);
    const { ports, taken } = renderingOver(ops, { clock });

    // Act
    const { pages } = await everyPageShared(ports, FILES, false);

    // Assert
    expect([...new Set(pages.map(({ found }) => found))]).toStrictEqual(["current"]);
    expect([taken(), clock.slept]).toStrictEqual([1, []]);
    expect(done.filter((each) => !/^(?:read|list) /u.test(each))).toStrictEqual([]);
  });

  it("take out the name of a page stale and right already, the page not written (case 7)", async () => {
    // Arrange
    const rows = rowsFor(1, 2);
    const { ops, files, done } = storeOf(rows, "right");
    const [first] = pagesMade(rows);
    files.set(FILES.pagesStale, `{"page":"${String(first?.page)}"}\n`);

    // Act
    await everyPageOver(ops, false);

    // Assert
    expect(files.has(FILES.pagesStale)).toBe(false);
    expect(done.filter((each) => each.startsWith("writeWhole"))).toStrictEqual([]);
  });
});
