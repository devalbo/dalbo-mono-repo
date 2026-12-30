import { describe, expect, it } from "vitest";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks receipts` (slice-012d, Design 4; Design 6's `since`): what's happened to the agent's
 * messages since its last look, its own `sliks receipts`, done, kept or pending.
 */

/** The same fake, its rows and files, its clock at `ms`. */
const at = (fake: Fake, ms: 1000 | 2000 | 3000 | 4000 | 5000): Fake => ({
  ...fake,
  ctx: { ...fake.ctx, now: () => ms },
});

/** cl-vk7 sends cl-rv1 two requests; cl-rv1 takes them in at 1 s and answers one at 2 s. */
const answered = async () => {
  const fake = await txWorld("sqlite", "cl-vk7");
  await tx(fake, "please look", "--to", "cl-rv1");
  await tx(fake, "and this", "--to", "cl-rv1");
  await rx(at(fake, 1000), "cl-rv1", "--author", "cl-rv1");
  const later = at(fake, 2000);
  await cli(later, "label", "cl-vk7/1", "accepted", "--author", "cl-rv1");
  await tx(later, "done", "--to", "cl-vk7", "--re", "cl-vk7/1", "--author", "cl-rv1");
  await tx(later, "and this, better", "--to", "cl-rv1", "--supersedes", "cl-vk7/2");
  return at(fake, 3000);
};

const receipts = (fake: Fake, ...words: readonly ("cl-vk7" | "cl-rv1" | "--self" | "--author")[]) =>
  cli(fake, "sliks", "receipts", ...words);

const NEWS = [
  "  cl-rv1 saw your 1 at Jan 1 00:00:01 UTC; accepted; answered by msg 1",
  "  your 2 superseded by your 3",
  "  cl-rv1 saw your 2 at Jan 1 00:00:01 UTC",
].join("\n");

describe("sliks receipts", () => {
  it("each reader's seen, response and answer, and what the agent superseded", async () => {
    // Arrange
    const fake = await answered();

    // Act
    const told = await receipts(fake, "cl-vk7");
    const printed = told.printed.join("\n");

    // Assert
    expect(printed.split("\n").toSorted()).toStrictEqual(NEWS.split("\n").toSorted());
  });

  it("with --self, said first; run again, no news: the look kept as pending", async () => {
    // Arrange
    const fake = await answered();

    // Act, Assert
    const told = await receipts(fake, "--self");
    expect(told.printed[0]).toBe("--self is cl-vk7, from DALBO_CLANKER");
    const later = await receipts(at(fake, 4000), "cl-vk7");
    expect(later.printed).toStrictEqual(["no news on what you sent"]);
  });

  it("a look kept by the author's next write still counts", async () => {
    // Arrange
    const fake = await answered();

    // Act
    await receipts(fake, "cl-vk7");

    // Arrange
    await tx(at(fake, 4000), "a note", "--to", "nobody");

    // Act, Assert
    const told = await receipts(at(fake, 5000), "cl-vk7");
    expect(told.printed).toStrictEqual(["no news on what you sent"]);
  });
});

describe("sliks receipts, what's a look (SINCE-01, SINCE-02)", () => {
  it("a refused run isn't one", async () => {
    // Arrange
    const fake = await answered();

    // Act
    await receipts(
      { ...fake, ctx: { ...fake.ctx, env: { ...fake.ctx.env, clanker: null } } },
      "--self",
    );

    // Act, Assert
    const told = await receipts(at(fake, 4000), "cl-vk7");
    expect(told.printed).not.toStrictEqual(["no news on what you sent"]);
  });

  it("a look by another, or for another, moves none", async () => {
    // Arrange
    const fake = await answered();

    // Act
    await receipts(fake, "cl-vk7", "--author", "cl-rv1");
    await receipts(fake, "cl-rv1");

    // Act, Assert
    const told = await receipts(at(fake, 4000), "cl-vk7");
    expect(told.printed).not.toStrictEqual(["no news on what you sent"]);
  });
});

/** The pending file's lines, said to be another repo's. */
const pendingOfAnother = ({ files }: Awaited<ReturnType<typeof answered>>) => {
  const [file, lines = ""] = [...files].find(([path]) => path.includes("pending")) ?? [];
  files.set(String(file), lines.replaceAll(/"repoId":"\w+"/gu, '"repoId":"ffffffffffff"'));
};

describe("sliks receipts, a look elsewhere or as it begins (SINCE-01, SINCE-02)", () => {
  it("a look of another repo's, in the pending file, isn't one", async () => {
    // Arrange
    const fake = await answered();

    // Act
    await receipts(fake, "cl-vk7");

    // Arrange
    pendingOfAnother(fake);

    // Act, Assert
    const told = await receipts(at(fake, 4000), "cl-vk7");
    expect(told.printed).not.toStrictEqual(["no news on what you sent"]);
  });

  it("what's timed as a look begins is told by the next, and by it alone (SINCE-03)", async () => {
    // Arrange
    const fake = await answered();

    // Act
    await receipts(fake, "cl-vk7");
    await cli(fake, "label", "cl-vk7/3", "accepted", "--author", "cl-rv1");
    // timed as this look begins: the next one's to tell, and told once (slice-033c, Design 7)
    const asItWas = await receipts(fake, "cl-vk7");
    const next = await receipts(at(fake, 4000), "cl-vk7");

    // Assert
    expect(asItWas.printed).toStrictEqual(["no news on what you sent"]);
    expect(next.printed[0]).toMatch(/your 3/u);
  });
});
