import { chmod, readFile, realpath } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dalbo, freshWorkspace } from "#tests/helpers/realDalbo.ts";

/** Each test spawns dalbo up to five times. */
const SPAWNS_MS = 60_000;
const AS = { DALBO_AUTHOR: "cl-vk7" };

describe("the JSON store's pages, the real binary (slice-003a3, Design 7)", () => {
  it(
    "writes a slice's page and slices.md at each write; a page folder made read-only is said, the facts kept, and caught up after",
    async () => {
      const workspace = await freshWorkspace();
      const run = (...args: Parameters<typeof dalbo>[1]) => dalbo(workspace, args, AS);
      await expect(run("init", "--store", "jsonl-fs", "--root", "records")).resolves.toMatchObject({
        code: 0,
      });
      const real = await realpath(workspace);
      const root = join(real, "records");
      await expect(run("slice", "add", "--name", "first")).resolves.toMatchObject({ code: 0 });
      const page = join(root, "slices/slice-001/slice.md");
      await expect(readFile(page, "utf8")).resolves.toContain("# slice-001: first\n");
      await expect(readFile(join(root, "slices.md"), "utf8")).resolves.toContain(
        "- [slice-001](slices/slice-001/slice.md): first; no state; no owner\n",
      );
      await chmod(join(root, "slices/slice-001"), 0o555);
      const set = await run("slice", "set", "slice-001", "--state", "building");
      await chmod(join(root, "slices/slice-001"), 0o755);
      expect(set.code).toBe(0);
      expect(set.stderr).toMatch(
        /slices\/slice-001\/slice\.md wasn't written: .*pages-stale\.jsonl/u,
      );
      await expect(readFile(join(root, "store/pages-stale.jsonl"), "utf8")).resolves.toBe(
        '{"page":"slices/slice-001/slice.md"}\n',
      );
      await expect(readFile(join(root, "slices.md"), "utf8")).resolves.toContain(
        "first; building; no owner",
      );
      const ran = await run("slices");
      expect(ran.stdout).toMatch(/^slice-001 +building/mu);
      await expect(run("slice", "add", "--name", "second")).resolves.toMatchObject({ code: 0 });
      await expect(readFile(page, "utf8")).resolves.toContain("- **State:** building\n");
      await expect(readFile(join(root, "store/pages-stale.jsonl"), "utf8")).rejects.toThrow(
        /ENOENT/u,
      );
    },
    SPAWNS_MS,
  );
});
