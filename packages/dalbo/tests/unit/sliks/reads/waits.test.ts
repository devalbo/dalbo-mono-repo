import { describe, expect, it } from "vitest";
import { txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";
import { lockHadTimes } from "#tests/helpers/locks/lockHadTimes.ts";

/** Which reads wait for a write under way: those that tell what's new by its time, and no other (slice-033c, Design 7). */

type Typed = "sliks" | "receipts" | "owed" | "slices" | "--changed" | "cl-vk7";
type Asked = readonly [waits: "once" | "never", ...words: readonly Typed[]];
const READS: readonly Asked[] = [
  ["once", "sliks", "receipts", "cl-vk7"],
  ["once", "slices", "--changed", "cl-vk7"],
  ["never", "sliks", "owed", "cl-vk7"],
];

describe("a read, and a write under way", () => {
  it.each(READS)("waits %s for it to end: %s %s", async (waits, ...words) => {
    // Arrange
    const { fake, asked } = lockHadTimes(await txWorld(), 1);

    // Act
    const { code } = await cli(fake, ...words);

    // Assert
    expect(code).toBe(0);
    expect(asked).toHaveBeenCalledTimes(waits === "once" ? 1 : 0);
  });
});
