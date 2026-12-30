import { shownWords } from "dalbo-brands";
import { message } from "@optique/core/message";
import { type RowAt, timestampSchema, filePathSchema } from "dalbo-facts";
import { LineUnreadableError } from "dalbo-store-interface";
import { describe, expect, it, vi } from "vitest";
import type { Refused } from "#src/commands/result.ts";
import { toldOf } from "#src/recording/trouble/watch/faults.ts";
import type { StoreFault } from "#src/recording/trouble/watch/troublePorts.ts";
import { cli } from "#tests/helpers/cli.ts";
import { CLANKER, DEVALBO, workspace } from "#tests/helpers/sliceCommands.ts";

/** Which of a command's refusals is a store's fault, and whose row it was over (slice-033d, Design 3). */

const ROW: RowAt = {
  type: shownWords("sliceAdded"),
  author: CLANKER,
  at: timestampSchema.parse("2026-12-27T04:00:00.000Z"),
  dalbo: null,
};
const UNREADABLE = new LineUnreadableError(
  { store: "jsonl-fs", root: filePathSchema.parse("/records") },
  { log: shownWords("store/days/d.log.jsonl"), line: 3 },
  shownWords("it's no JSON"),
);
const FAULT: NonNullable<Refused["error"]["fault"]> = {
  stores: ["jsonl-fs"],
  problem: { is: "differ", facts: 1 },
  where: null,
  writing: null,
};
const faultOver = (row: RowAt | undefined): Refused => ({
  success: false,
  error: {
    code: "STORE_PARITY",
    message: message`they differ`,
    fault: FAULT,
    ...(row === undefined ? {} : { row }),
  },
});
const ASKERS: Refused = {
  success: false,
  error: { code: "AUTHOR_REQUIRED", message: message`who`, row: ROW },
};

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
    expect(storeFault.mock.calls).toStrictEqual([[{ code: "STORE_PARITY", ...FAULT, row: told }]]);
  });

  it("is none for a refusal that's the asker's to put right", () => {
    // Arrange
    const storeFault = vi.fn<StoreFault>();

    // Act
    toldOf({ storeFault }, ASKERS, DEVALBO);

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

describe("a store that can't be read (slice-033d)", () => {
  it("is told as its command's refused, with no row, since none was got", async () => {
    // Arrange
    const storeFault = vi.fn<StoreFault>();
    const fake = workspace({});
    const facts = { ...fake.ctx.facts, open: () => Promise.reject(UNREADABLE) };

    // Act
    const ran = await cli({ ...fake, ctx: { ...fake.ctx, facts, storeFault } }, "slices");

    // Assert
    expect(ran.code).toBe(2);
    expect(storeFault.mock.calls).toStrictEqual([
      [
        {
          code: "STORE_UNREADABLE",
          stores: ["jsonl-fs"],
          problem: { is: "log-line", log: "store/days/d.log.jsonl", line: 3 },
          where: { is: "file", file: "store/days/d.log.jsonl" },
          writing: null,
          row: null,
        },
      ],
    ]);
  });
});

describe("a refusal, by whether it's a store's fault and watched (slice-033d)", () => {
  it("is told for no other refusal", async () => {
    // Arrange
    const storeFault = vi.fn<StoreFault>();
    const fake = workspace({});
    const ctx = { ...fake.ctx, storeFault };

    // Act
    const ran = await cli({ ...fake, ctx }, "slice", "set", "slice-099", "--state", "building");

    // Assert
    expect(ran.printed.join("\n")).toMatch(/^dalbo: SLICE_[A-Z_]+: /u);
    expect(storeFault).not.toHaveBeenCalled();
  });

  it("is refused as it was where nothing's watched", async () => {
    // Arrange
    const fake = workspace({});
    const facts = { ...fake.ctx.facts, open: () => Promise.reject(UNREADABLE) };

    // Act
    const ran = await cli({ ...fake, ctx: { ...fake.ctx, facts } }, "slices");

    // Assert
    expect([ran.code, ran.printed.join("\n")]).toStrictEqual([
      2,
      expect.stringMatching(/^dalbo: STORE_UNREADABLE: /u),
    ]);
  });
});
