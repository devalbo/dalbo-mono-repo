import { describe, expect, it } from "vitest";
import { rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/**
 * What a look tells, by its time (slice-033c, Design 7): from the last look's start, that one in, up to its own, that one out. So each row
 * is told once, one timed at a look's very start by the next, and one timed while it reads by the next too.
 */

/** The same fake, its rows and files, its clock at `ms`. */
const at = (fake: Fake, ms: ReturnType<Fake["ctx"]["now"]>): Fake => ({
  ...fake,
  ctx: { ...fake.ctx, now: () => ms },
});

/** A look as it's typed. */
type Look = readonly Parameters<typeof cli>[1][];
const RECEIPTS: Look = ["sliks", "receipts", "cl-vk7"];
const POLL: Look = ["poll", "cl-vk7"];
const CHANGED: Look = ["slices", "--changed", "cl-vk7"];

const TIMES = [
  { when: "a millisecond before the look's start", ms: 2999, told: [true, false] },
  { when: "at the look's start", ms: 3000, told: [false, true] },
  { when: "while the look reads", ms: 3001, told: [false, true] },
];

/** Whether each of two looks, at 3 s and at 4 s, says `words`. */
const toldBy = async (fake: Fake, look: Look, words: RegExp) => {
  const first = await cli(at(fake, 3000), ...look);
  const second = await cli(at(fake, 4000), ...look);
  return [first, second].map(({ printed }) => words.test(printed.join("\n")));
};

describe.each([
  { name: "poll", look: POLL },
  { name: "sliks receipts", look: RECEIPTS },
])("a message seen, told by $name", ({ look }) => {
  it.each(TIMES)("once, by the right look: $when", async ({ ms, told }) => {
    // Arrange
    const fake = await txWorld("sqlite", "cl-vk7");
    await tx(at(fake, 1000), "please look", "--to", "cl-rv1");
    await cli(at(fake, 2000), ...look);
    await rx(at(fake, ms), "cl-rv1", "--author", "cl-rv1");

    // Act
    const said = await toldBy(fake, look, /cl-rv1 saw your 1 /u);

    // Assert
    expect(said).toStrictEqual(told);
  });
});

describe("a slice's owner set, told by slices --changed", () => {
  it.each(TIMES)("once, by the right look: $when", async ({ ms, told }) => {
    // Arrange
    const fake = await txWorld("sqlite", "cl-vk7");
    await cli(at(fake, 1000), "slice", "add", "--name", "one", "--author", "devalbo");
    await cli(at(fake, 2000), ...CHANGED);
    await cli(at(fake, ms), "slice", "assign", "slice-001", "cl-vk7", "--author", "devalbo");

    // Act
    const said = await toldBy(fake, CHANGED, /owner set to cl-vk7/u);

    // Assert
    expect(said).toStrictEqual(told);
  });
});
