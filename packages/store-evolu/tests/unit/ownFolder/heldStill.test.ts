import { lockWaitMsSchema } from "dalbo-facts";
import { steppedClock } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { heldStill, untilAfter } from "#src/node/keeping/heldStill.ts";

/** What others may be changing, had as it was at one moment (slice-062b, Design 8). */

type Seen = "a" | "b" | "c";
/** Looks that find each of `seen` in turn, then the last of them again and again; and how many there were. */
const finding = (seen: readonly Seen[]) => {
  const left = [...seen];
  const found: Seen[] = [];
  const look = () => {
    const [next = "c"] = left.length > 1 ? left.splice(0, 1) : left;
    found.push(next);
    return Promise.resolve(next);
  };
  return { looks: { look, isSame: (one: Seen, other: Seen) => one === other }, found };
};
const WAIT = lockWaitMsSchema.parse(25);

describe("a thing had as it was at one moment", () => {
  it("is what two looks one after the other both found, looked at no more", async () => {
    // Arrange
    const { looks, found } = finding(["a", "a", "b"]);

    // Act
    const held = await heldStill(looks, untilAfter(steppedClock(), WAIT));

    // Assert
    expect(held).toBe("a");
    expect(found).toStrictEqual(["a", "a"]);
  });

  it("is tried again where it changed between the two", async () => {
    // Arrange
    const { looks } = finding(["a", "b", "b", "c", "c"]);

    // Act
    const held = await heldStill(looks, untilAfter(steppedClock(), WAIT));

    // Assert
    expect(held).toBe("c");
  });

  it("is none where it's changed each time till the time is up", async () => {
    // Arrange
    const { looks, found } = finding(["a", "b", "a", "b", "a", "b", "a", "b", "c", "c"]);

    // Act
    const held = await heldStill(looks, untilAfter(steppedClock(), WAIT));

    // Assert
    expect(held).toBeNull();
    expect(found).toHaveLength(8);
  });

  it("is looked at once where there's no time at all", async () => {
    // Arrange
    const { looks } = finding(["a", "a"]);

    // Act
    const held = await heldStill(looks, untilAfter(steppedClock(), lockWaitMsSchema.parse(0)));

    // Assert
    expect(held).toBe("a");
  });
});
