import { shownWords } from "dalbo-brands";
import { message } from "@optique/core/message";
import { type RowAt, timestampSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import type { Refused } from "#src/commands/result.ts";
import { toldOf } from "#src/recording/trouble/watch/faults.ts";
import type { StoreFault } from "#src/recording/trouble/watch/troublePorts.ts";
import { CLANKER, DEVALBO } from "#tests/helpers/sliceCommands.ts";

/** Which of a command's refusals is a store's fault, and whose row it was over (slice-033d, Design 3). */

const ROW: RowAt = {
  type: shownWords("sliceAdded"),
  author: CLANKER,
  at: timestampSchema.parse("2026-12-27T04:00:00.000Z"),
  dalbo: null,
};
const refusedWith = (code: Refused["error"]["code"], row: RowAt | undefined): Refused => ({
  success: false,
  error: {
    code,
    message: message`they differ`,
    ...(row === undefined ? {} : { row }),
  },
});
const faultOver = (row: RowAt | undefined) => refusedWith("STORE_PARITY", row);

describe("a store's fault told (slice-033d)", () => {
  it.each<readonly [Parameters<typeof shownWords>[0], RowAt | undefined, RowAt | null]>([
    ["the row's own author", ROW, ROW],
    ["the writer, for one being written", { ...ROW, author: null }, { ...ROW, author: DEVALBO }],
    ["no row, where none's known", undefined, null],
  ])("has %s, and the refusal's as it was", (_what, given, told) => {
    // Arrange
    const storeFault = vi.fn<StoreFault>();
    const refused = faultOver(given);

    // Act
    const same = toldOf({ storeFault }, refused, DEVALBO);

    // Assert
    expect(same).toBe(refused);
    expect(storeFault.mock.calls).toStrictEqual([["STORE_PARITY", told]]);
  });

  it("is none for a refusal that's the asker's to put right", () => {
    // Arrange
    const storeFault = vi.fn<StoreFault>();

    // Act
    toldOf({ storeFault }, refusedWith("AUTHOR_REQUIRED", ROW), DEVALBO);

    // Assert
    expect(storeFault).not.toHaveBeenCalled();
  });

  it("changes nothing where nothing's watched", () => {
    // Arrange
    const refused = faultOver(ROW);

    // Act, Assert
    expect(toldOf({}, refused, DEVALBO)).toBe(refused);
  });
});
