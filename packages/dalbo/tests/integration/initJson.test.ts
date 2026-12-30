import { readdir, readFile, realpath, rm } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dalbo, freshWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";

/** Each test spawns dalbo up to six times. */
const SPAWNS_MS = 60_000;
const AS = { DALBO_AUTHOR: "cl-vk7" };

describe("dalbo init --store jsonl-fs, the real binary (slice-003a3, Design 6)", () => {
  it(
    "makes it at the root, takes writes, and is set up again from its files alone, as a clone is",
    async () => {
      const workspace = await freshWorkspace();
      const run = (...args: Parameters<typeof dalbo>[1]) => dalbo(workspace, args, AS);
      const set = ["init", "--store", "jsonl-fs", "--root", "records"] as const;
      const made = await run(...set);
      expect(made).toMatchObject({ code: 0 });
      const real = await realpath(workspace);
      const store = join(real, "records", "store");
      expect(made.stdout).toContain(`dalbo: made jsonl-fs, whole, at ${store}\n`);
      const ran = await run("slice", "add", "--name", "first");
      expect(ran.stdout).toMatch(/slice-001 .* to jsonl-fs/u);
      const names = await readdir(storeOf(workspace));
      expect(names.toSorted()).not.toContain("dalbo-db.sqlite");
      await rm(storeOf(workspace), { recursive: true });
      const again = await run(...set);
      expect(again.stdout).toContain(`dalbo: kept jsonl-fs as it is, at ${store}\n`);
      const listed = await run("slices");
      expect(listed.stdout).toMatch(/^slice-001 .*first$/mu);
      const log = await readFile(join(store, "slices/slice-001/slice.log.jsonl"), "utf8");
      expect(log.trimEnd().split("\n")).toHaveLength(1);
    },
    SPAWNS_MS,
  );

  it(
    "is refused, ROOT_REQUIRED, with no --root and no terminal, and writes nothing",
    async () => {
      const workspace = await freshWorkspace();
      const refused = await dalbo(workspace, ["init", "--store", "jsonl-fs"], AS);
      expect(refused.code).toBe(2);
      expect(refused.stdout).toMatch(/^dalbo: ROOT_REQUIRED: .*\n.*--root <folder>$/mu);
      await expect(readdir(storeOf(workspace))).rejects.toThrow(/ENOENT/u);
    },
    SPAWNS_MS,
  );
});
