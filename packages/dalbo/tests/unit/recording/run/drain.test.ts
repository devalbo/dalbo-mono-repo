import { describe, expect, it } from "vitest";
import { filePathSchema } from "dalbo-facts";
import type { Files } from "#src/adapters/ports.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake, FakeOptions } from "#tests/helpers/fakeContext.ts";
import { leaveWaiting, pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { PENDING, pendingIn, ranIn } from "#tests/unit/recording/pendingRows.ts";

/** What a run that stopped partway left, and the next write (slice-012b, Design 6). */

const DRAIN = filePathSchema.parse(`${PENDING}.draining-999-left`);

/** A read by each of two authors, their rows in a drain of run 999's, as a run killed partway leaves it. */
const leftAt = async (options: FakeOptions) => {
  const fake = workspace(options);
  await cli(fake, "slices");
  await cli(fake, "slices", "--author", "cl-rv1");
  const text = pendingText(fake, PENDING);
  leaveWaiting(fake, PENDING, DRAIN, text);
  return fake;
};

/** `fake`, its drain moved by another run just before this one goes to. */
const movedFirst = (fake: Fake): Fake => {
  const files: Files = {
    ...fake.ctx.files,
    rename: (from, to) =>
      from === DRAIN
        ? Promise.reject(Object.assign(new Error("no such file"), { code: "ENOENT" }))
        : fake.ctx.files.rename(from, to),
  };
  return { ...fake, ctx: { ...fake.ctx, files } };
};

describe("a drain left behind by a run that's gone (slice-012b, Design 6)", () => {
  it("is taken in by the next write: its author's rows written, another's put back, the drain gone", async () => {
    // Arrange
    const fake = await leftAt({});

    // Act
    await cli(fake, "slice", "add", "--name", "one");

    // Assert
    expect(ranIn(fake, "sqlite").toSorted()).toStrictEqual(["slice add done", "slices done"]);
    expect(pendingIn(fake)).toMatchObject([{ fact: { commandName: "slices" } }]);
    expect([...fake.files.keys()].filter((file) => file.includes(".draining-"))).toStrictEqual([]);
  });

  it("is left while its run still runs, as is a file that names no run", async () => {
    // Arrange
    const fake = await leftAt({ running: [999] });
    fake.files.set(`${PENDING}.draining-left`, "");

    // Act
    await cli(fake, "slice", "add", "--name", "one");

    // Assert
    expect(ranIn(fake, "sqlite")).toStrictEqual(["slice add done"]);
    expect([fake.files.has(DRAIN), fake.files.has(`${PENDING}.draining-left`)]).toStrictEqual([
      true,
      true,
    ]);
  });

  it("is left to the run that moved it first", async () => {
    // Arrange
    const fake = await leftAt({});

    // Act
    await cli(movedFirst(fake), "slice", "add", "--name", "one");

    // Assert
    expect(ranIn(fake, "sqlite")).toStrictEqual(["slice add done"]);
    expect(fake.files.has(DRAIN)).toBe(true);
  });
});
