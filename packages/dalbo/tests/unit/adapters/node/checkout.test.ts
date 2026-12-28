import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkoutCommit } from "../../../../src/adapters/node/checkout.ts";
import { path } from "../../../helpers/fakeContext.ts";
import { tempFolder } from "dalbo-vitest-preset";

/**
 * dalbo's own commit, read from a checkout's `.git` files (slice-013a, chosen 16): laid out by hand
 * in a scratch folder, as git leaves them, so no git is run.
 */

const A = "a".repeat(40);
const B = "b".repeat(40);
const C = "c".repeat(40);

/** A folder or file, by its path under the scratch folder. */
type Under = Parameters<typeof join>[number];

/** The checkouts laid out in a scratch folder, and what the commit of the one at a path under it is read as. */
const laidOut = async () => {
  const scratch = tempFolder("dalbo-checkout-");
  /** Writes `text` to `under`, making its folders. */
  const put = async (under: Under, text: Parameters<typeof writeFile>[1]): Promise<void> => {
    const file = join(scratch, under);
    await mkdir(join(file, ".."), { recursive: true });
    await writeFile(file, text);
  };
  await put("main/.git/HEAD", "ref: refs/heads/main\n");
  await put("main/.git/refs/heads/main", `${A}\n`);
  await put("main/.git/packed-refs", `# pack-refs\n${C} refs/heads/packed\n`);
  await mkdir(join(scratch, "main/packages/dalbo"), { recursive: true });
  await put("main/.git/worktrees/wt/HEAD", "ref: refs/heads/packed\n");
  await put("main/.git/worktrees/wt/commondir", "../..\n");
  await put("wt/.git", `gitdir: ${join(scratch, "main/.git/worktrees/wt")}\n`);
  await put("detached/.git/HEAD", `${B}\n`);
  await put("gone/.git/HEAD", "ref: refs/heads/nowhere\n");
  await mkdir(join(scratch, "empty/.git"), { recursive: true });
  return (under: Under) => checkoutCommit(path(join(scratch, under)));
};

describe("checkoutCommit", () => {
  it("reads a branch's loose ref, from a folder below the checkout's top", async () => {
    // Arrange
    const at = await laidOut();

    // Act, Assert
    expect(await at("main/packages/dalbo")).toBe(A);
  });

  it("follows a worktree's gitdir to the shared folder's packed refs", async () => {
    // Arrange
    const at = await laidOut();

    // Act, Assert
    expect(await at("wt")).toBe(C);
  });

  it("reads a detached head as it is", async () => {
    // Arrange
    const at = await laidOut();

    // Act, Assert
    expect(await at("detached")).toBe(B);
  });

  it("is null for a branch with no commit, a checkout with no HEAD, and no checkout", async () => {
    // Arrange
    const at = await laidOut();

    // Act, Assert
    expect(await at("gone")).toBeNull();
    expect(await at("empty")).toBeNull();
    expect(await checkoutCommit(path("/"))).toBeNull();
  });
});
