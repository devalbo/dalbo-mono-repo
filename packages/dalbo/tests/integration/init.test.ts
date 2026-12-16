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
      // Each side's words and exit in every failure, so one can be read (the style guide; item 88).
      const both = JSON.stringify(runs);
      expect(
        runs.map(({ code }) => code),
        both,
      ).toEqual([0, 0]);
      // The one that made its store writes the config and names the repo, under one hold (A16).
      const said = runs.map((run) => run.stdout.split("\n").filter(Boolean));
      const wrote = said.filter((lines) => lines.some((line) => line.startsWith("dalbo: wrote ")));
      expect(wrote, both).toHaveLength(1);
      expect(wrote[0]?.at(-1)).toMatch(
        /^dalbo: repo named dalbo-mono-repo: [\w-]{8} to (?:sqlite|evolu)$/u,
      );
      const lasts = said.map((lines) => lines.at(-1));
      expect(lasts, both).toContain("dalbo: nothing changed");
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
      expect(run.stdout).toMatch(
        /STORE_REQUIRED: .*\n.*--store jsonl-fs, sqlite, evolu, parity or trio/u,
      );
      await expect(readdir(storeOf(workspace))).rejects.toThrow(/ENOENT/u);
    },
    SPAWNS_MS,
  );
});
