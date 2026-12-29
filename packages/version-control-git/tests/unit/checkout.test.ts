import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { commitByFiles } from "dalbo-version-control-git/node";

/**
 * The commit a checkout is at, read from its `.git` files (slice-013a, chosen 16): laid out by hand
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
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, text);
  };
  await put("main/.git/HEAD", "ref: refs/heads/main\n");
  await put("main/.git/refs/heads/main", `${A}\n`);
  await put("main/.git/packed-refs", `# pack-refs\n${C} refs/heads/packed\n`);
  await mkdir(join(scratch, "main/packages/dalbo"), { recursive: true });
  await put("main/.git/worktrees/wt/HEAD", "ref: refs/heads/packed\n");
  await put("main/.git/worktrees/wt/commondir", "../..\n");
  await put("wt/.git", `gitdir: ${join(scratch, "main/.git/worktrees/wt")}\n`);
  await put("main/.git/worktrees/loose/HEAD", "ref: refs/heads/main\n");
  await put("main/.git/worktrees/loose/commondir", "../..\n");
  await put("loose/.git", `gitdir: ${join(scratch, "main/.git/worktrees/loose")}\n`);
  await put("detached/.git/HEAD", `${B}\n`);
  await put("garbled/.git/HEAD", "half a comm");
  await put("gone/.git/HEAD", "ref: refs/heads/nowhere\n");
  await mkdir(join(scratch, "empty/.git"), { recursive: true });
  return (under: Under) => commitByFiles(filePathSchema.parse(join(scratch, under)));
};

describe("a checkout's commit, by its files", () => {
  it.each([
    ["a branch's loose ref, from a folder below the checkout's top", "main/packages/dalbo", A],
    ["a worktree's branch, in the shared folder's packed refs", "wt", C],
    ["a worktree's branch, loose in the shared folder", "loose", A],
    ["a detached head as it is", "detached", B],
    ["none for a HEAD that names no commit and no branch", "garbled", null],
    ["none for a branch with no commit", "gone", null],
    ["none for a checkout with no HEAD", "empty", null],
  ])("is %s", async (_what, under, commit) => {
    // Arrange
    const at = await laidOut();

    // Act
    const found = await at(under);

    // Assert
    expect(found).toBe(commit);
  });

  it("is none in no checkout", async () => {
    // Act
    const found = await commitByFiles(filePathSchema.parse("/"));

    // Assert
    expect(found).toBeNull();
  });
});
