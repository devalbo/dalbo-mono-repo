import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkoutCommit } from "../../../../src/adapters/node/checkout.ts";
import { path } from "../../../helpers/fakeContext.ts";

/**
 * dalbo's own commit, read from a checkout's `.git` files (slice-013a, chosen 16): laid out by hand
 * in a scratch folder, as git leaves them, so no git is run.
 */

const A = "a".repeat(40);
const B = "b".repeat(40);
const C = "c".repeat(40);
let scratch = "";

/** Writes `text` to `at` under the scratch folder, making its folders. */
const put = async (at: string, text: string): Promise<void> => {
  const file = join(scratch, at);
  await mkdir(join(file, ".."), { recursive: true });
  await writeFile(file, text);
};

beforeAll(async () => {
  scratch = await mkdtemp(join(tmpdir(), "dalbo-checkout-"));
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
});

afterAll(async () => {
  await rm(scratch, { recursive: true, force: true });
});

const at = (folder: string) => checkoutCommit(path(join(scratch, folder)));

describe("checkoutCommit", () => {
  it("reads a branch's loose ref, from a folder below the checkout's top", async () => {
    expect(await at("main/packages/dalbo")).toBe(A);
  });

  it("follows a worktree's gitdir to the shared folder's packed refs", async () => {
    expect(await at("wt")).toBe(C);
  });

  it("reads a detached head as it is", async () => {
    expect(await at("detached")).toBe(B);
  });

  it("is null for a branch with no commit, a checkout with no HEAD, and no checkout", async () => {
    expect(await at("gone")).toBeNull();
    expect(await at("empty")).toBeNull();
    expect(await checkoutCommit(path("/"))).toBeNull();
  });
});
