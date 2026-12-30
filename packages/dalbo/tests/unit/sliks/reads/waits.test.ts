import { describe, expect, it } from "vitest";
import { txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";
import { lockHadTimes } from "#tests/helpers/locks/lockHadTimes.ts";

/** Which reads wait for a write under way: those that tell what's new by its time, and no other (slice-033c, Design 7). */

type Typed = "sliks" | "receipts" | "owed" | "slices" | "--changed" | "cl-vk7";
type Waits = "once" | "never";
interface Asked {
  readonly waits: Waits;
  readonly words: readonly Typed[];
}
const READS: readonly Asked[] = [
  { waits: "once", words: ["sliks", "receipts", "cl-vk7"] },
  { waits: "once", words: ["slices", "--changed", "cl-vk7"] },
  { waits: "never", words: ["sliks", "owed", "cl-vk7"] },
];

describe("a read, and a write under way", () => {
  it.each(READS)("waits $waits for it to end: $words.0 $words.1", async ({ waits, words }) => {
    // Arrange
    const times = { once: 1, never: 0 };
    const world = await txWorld("sqlite");
    const { fake, asked } = lockHadTimes(world, 1);

    // Act
    const { code } = await cli(fake, ...words);

    // Assert
    expect(code).toBe(0);
    expect(asked).toHaveBeenCalledTimes(times[waits]);
  });
});
