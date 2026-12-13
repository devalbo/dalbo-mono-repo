import { mkdir, readdir } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { dalbo, freshWorkspace, storeOf } from "../helpers/realDalbo.ts";
import { lockHolder } from "../helpers/storeFiles.ts";

/** Each test spawns dalbo twice, each making a store. */
const SPAWNS_MS = 60_000;

describe("dalbo init, the real binary (slice-003a2c, Design 1)", () => {
  it(
    "two at once: one store left, made whole, the other init saying its config (V9)",
    async () => {
      const workspace = await freshWorkspace();
      const store = storeOf(workspace);
      await mkdir(store, { recursive: true });
      const held = await lockHolder(storeFolderSchema.parse(store));
      const sqlite = dalbo(workspace, ["init", "--store", "sqlite", "--author", "cl-vk7"]);
      const evolu = dalbo(workspace, ["init", "--store", "evolu", "--author", "cl-vk7"]);
      await held.release();
      const runs = await Promise.all([sqlite, evolu]);
      expect(runs.map((run) => run.code)).toEqual([0, 0]);
      const said = runs.map((run) => run.stdout.split("\n").filter(Boolean).at(-1));
      expect(said.filter((line) => line?.startsWith("dalbo: wrote ") === true)).toHaveLength(1);
      expect(said).toContain("dalbo: nothing changed");
      const left = (await readdir(store)).filter((name) => name !== "dalbo-store.lock").toSorted();
      expect([
        ["dalbo-db.sqlite", "dalbo-store.json"],
        ["dalbo-db-evolu", "dalbo-store.json"],
      ]).toContainEqual(left);
    },
    SPAWNS_MS,
  );

  it(
    "is refused, naming --store, with no terminal to ask in, and writes nothing (S17)",
    async () => {
      const workspace = await freshWorkspace();
      const run = await dalbo(workspace, ["init", "--author", "cl-vk7"]);
      expect(run.code).toBe(2);
      expect(run.stdout).toMatch(/STORE_REQUIRED: .*\n.*--store sqlite, evolu or parity/u);
      await expect(readdir(storeOf(workspace))).rejects.toThrow(/ENOENT/u);
    },
    SPAWNS_MS,
  );
});
