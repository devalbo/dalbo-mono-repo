import { describe, expect, it } from "vitest";
import type { Context } from "#src/adapters/ports.ts";
import { orLeft } from "#src/pages/pagesLeft.ts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";

/** A command's pages once its facts are kept (slice-033c, Design 13a). */

/** The fake, and what it says on stderr. */
const saying = () => {
  const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
  const said: Parameters<Context["printError"]>[0][] = [];
  const printError: Context["printError"] = (words) => {
    said.push(words);
  };
  return { ctx: { ...fake.ctx, printError }, said };
};

describe("the pages, once the facts are kept", () => {
  it("are given back where they were written, and nothing is said", async () => {
    // Arrange
    const { ctx, said } = saying();

    // Act
    const written = await orLeft(ctx, () => Promise.resolve("written"));

    // Assert
    expect(written).toBe("written");
    expect(said).toStrictEqual([]);
  });

  it("refuse nothing where they can't be: it's said, and not to run it again", async () => {
    // Arrange
    const { ctx, said } = saying();

    // Act
    const written = await orLeft(ctx, () => Promise.reject(new Error("the disk is full")));

    // Assert
    expect(written).toBeNull();
    expect(said.join("\n")).toContain(
      "kept; its pages weren't written, and the next write that has a page does them. Don't run it again (the disk is full)",
    );
  });
});
