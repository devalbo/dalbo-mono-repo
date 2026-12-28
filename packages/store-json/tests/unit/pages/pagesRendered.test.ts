import {
  JSON_ROOT,
  logged,
  type MemoryFileOps,
  memoryFileOps,
} from "../../../shared-test/index.ts";
import {
  MADE_UP_LINE,
  MADE_UP_ROWS,
  MESSAGE_1,
  MESSAGE_6,
  everyPageOver,
} from "#tests/helpers/madeUp.ts";
import { at, plain } from "#tests/helpers/afterWrite.ts";
import { describe, expect, it } from "vitest";
import type { Message } from "@optique/core/message";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { staleIn } from "#src/pages/pagesWritten.ts";

/** Design 7, by `pages render`: every page made again from the rows, or looked at. */

const FILES = jsonFilesAt(JSON_ROOT);
const HAND_KEPT = "🐠 cl-vk7 → cl-rv1 @ Dec 20 10:00:00 UTC [msg 1]: kept by hand\n";

/** The pages the stale list names. */
const staleNames = (files: MemoryFileOps["files"]) => staleIn(files.get(FILES.pagesStale) ?? null);

describe("every page rendered again (slice-012c, part 8: pages render)", () => {
  it("writes each page the rows put there, then finds each current", async () => {
    // Arrange
    const { ops, files } = memoryFileOps();
    logged(files, MADE_UP_ROWS);

    // Act
    const first = (await everyPageOver(ops, false)).pages;

    // Assert
    expect([...new Set(first.map(({ found }) => found))]).toStrictEqual(["written"]);
    expect(first.map(({ page }) => page)).toContain(MESSAGE_6);
    expect(files.get(at(MESSAGE_6))).toContain("slikWritten ");

    // Act
    const again = (await everyPageOver(ops, false)).pages;

    // Assert
    expect(again.map(({ found }) => found)).toEqual(first.map(() => "current"));
  });
});

describe("every page looked at, or one of them kept by hand (slice-012c, part 8: pages render)", () => {
  it("checked, writes nothing, naming each page missing or stale", async () => {
    // Arrange
    const { ops, files } = memoryFileOps();
    logged(files, MADE_UP_ROWS);
    await everyPageOver(ops, false);
    files.delete(at(MESSAGE_6));
    files.set(at(MESSAGE_1), `${MADE_UP_LINE}\nchanged\n`);
    const before = new Map(files);

    // Act
    const checked = (await everyPageOver(ops, true)).pages;

    // Assert
    expect(checked.filter(({ found }) => found !== "current")).toEqual([
      { page: MESSAGE_1, found: "stale" },
      { page: MESSAGE_6, found: "missing" },
    ]);
    expect(files).toEqual(before);
  });

  it("leaves a page kept by hand, says so, finds it stale and names it so", async () => {
    // Arrange
    const { ops, files } = memoryFileOps();
    logged(files, MADE_UP_ROWS);
    files.set(at(MESSAGE_1), HAND_KEPT);
    const said: Message[] = [];

    // Act
    const { pages: found } = await everyPageOver(ops, false, {
      said: (words) => {
        said.push(words);
      },
    });

    // Assert
    expect(found.filter(({ found: each }) => each !== "written")).toEqual([
      { page: MESSAGE_1, found: "stale" },
    ]);
    expect([files.get(at(MESSAGE_1)), plain({ said }).length]).toStrictEqual([HAND_KEPT, 1]);
    expect(staleNames(files)).toStrictEqual([MESSAGE_1]);
  });
});
