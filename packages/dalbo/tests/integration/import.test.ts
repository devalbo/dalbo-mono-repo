import { copyFile, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import type { z } from "zod";
import { shownWords } from "dalbo-brands";
import { type FilePath, agentSchema, filePathSchema, STORE_FILES, FACT_TYPES } from "dalbo-facts";
import { exportedOf, textsOf, zipWith } from "../helpers/exportZips.ts";
import { VERSION_4 } from "../helpers/storeConfigs.ts";
import {
  dalbo,
  freshWorkspace,
  relayForTests,
  setUpWorkspace,
  storeOf,
} from "../helpers/realDalbo.ts";
import { stateSetFact, factOf } from "dalbo-facts/shared-test";

/** Three spawns to write and export, then an import and an export a store. */
const SPAWNS_MS = 180_000;
const viaRelay = relayForTests();
const as = (author: z.input<typeof agentSchema>) => ({ DALBO_AUTHOR: author });

/** A store with two authors' rows, exported by the pair: the workspace, and its zip's path. */
const exported = async (): Promise<{ readonly workspace: FilePath; readonly zip: FilePath }> => {
  const workspace = await setUpWorkspace();
  for (const { author, name } of [
    { author: "devalbo", name: "one" },
    { author: "cl-vk7", name: 'two, with a "quote"\nand a line' },
  ]) {
    const added = await dalbo(
      workspace,
      ["slice", "add", "--name", name, ...viaRelay()],
      as(author),
    );
    expect(added).toMatchObject({ code: 0 });
  }
  const run = await dalbo(
    workspace,
    ["facts", "export", "facts.zip", ...viaRelay()],
    as("devalbo"),
  );
  expect(run).toMatchObject({ code: 0 });
  return { workspace, zip: filePathSchema.parse(join(workspace, "facts.zip")) };
};

/** Every secret Evolu keeps in a store folder: the group's, and each author's. */
const secretsIn = async (folder: FilePath) => {
  const evolu = join(folder, STORE_FILES.evolu);
  const names = await readdir(evolu, { recursive: true });
  return Promise.all(
    names
      .filter((name) => name.endsWith(".secret"))
      .map((name) => readFile(join(evolu, name), "utf8")),
  );
};

describe("facts import, on real stores (slice-003a2d, done-when 2, 3 and 5)", () => {
  it(
    "builds each store from the pair's zip, each author's rows theirs, and it exports as the zip",
    async () => {
      const { workspace, zip } = await exported();
      const given = await readFile(zip);
      const secrets = await secretsIn(storeOf(workspace));
      expect(secrets.length).toBeGreaterThan(2);
      for (const secret of secrets) expect(given.includes(secret)).toBe(false);
      for (const store of ["sqlite", "evolu", "parity"]) {
        const into = await freshWorkspace();
        await copyFile(zip, join(into, "given.zip"));
        const env = { ...as("cl-albo1"), DALBO_STORE: store };
        const run = await dalbo(into, ["facts", "import", "given.zip", ...viaRelay()], env);
        expect(run).toMatchObject({ code: 0, stderr: "" });
        expect(run.stdout).toMatch(
          new RegExp(
            // The zip's commandRan rows too, each command's own (slice-013a, Design 15), and its locks' measures (slice-033a).
            `^dalbo: imported 2 sliceAdded, \\d+ commandRan, \\d+ measured, 1 repoNamed into /.+/store, as ${store}, for devalbo, cl-vk7\ndalbo: checked: the store exports as the zip\n$`,
            "u",
          ),
        );
        if (store !== "sqlite") {
          // Each author's own database, theirs written as them; the runner's made as init makes it.
          const databases = await readdir(join(storeOf(into), STORE_FILES.evolu));
          for (const author of ["devalbo", "cl-vk7", "cl-albo1"]) {
            expect(databases.some((name) => name.startsWith(`dalbo-db-${author}-`))).toBe(true);
          }
        }
        if (store !== "evolu") {
          const again = await dalbo(into, ["facts", "export", "again.zip", ...viaRelay()], env);
          expect(again).toMatchObject({ code: 0 });
          expect(await readFile(join(into, "again.zip"))).toEqual(given);
        }
        const refused = await dalbo(into, ["facts", "import", "given.zip", ...viaRelay()], env);
        expect(refused).toMatchObject({ code: 2 });
        expect(refused.stdout).toContain("holds a store already");
      }
    },
    SPAWNS_MS,
  );
});

describe("facts import, every kind into real Evolu (cl-rp1's finding 5 on slice-003a2d)", () => {
  it(
    "writes every kind into real Evolu, each author's as theirs, and it exports as the zip",
    async () => {
      const [devalbo, clanker] = ["devalbo", "cl-vk7"].map((raw) => agentSchema.parse(raw));
      if (devalbo === undefined || clanker === undefined) throw new Error("two authors");
      // Exported on the fake, its manifest at the real dalbo's version, as this dalbo writes it.
      const fake = await exportedOf([
        { fact: stateSetFact({ note: 'a note, "quoted"\nover two lines' }), author: clanker },
        ...FACT_TYPES.map((type, at) => ({
          fact: factOf(type),
          author: at % 2 === 0 ? devalbo : clanker,
        })),
      ]);
      const zip = await zipWith(textsOf(fake), {
        version: mustBe(VERSION_4.at(-1), shownWords("last migration")),
      });
      const into = await freshWorkspace();
      await writeFile(join(into, "given.zip"), zip);
      const env = { ...as("cl-albo1"), DALBO_STORE: "evolu" };
      const run = await dalbo(into, ["facts", "import", "given.zip", ...viaRelay()], env);
      expect(run).toMatchObject({ code: 0, stderr: "" });
      const counts = FACT_TYPES.map((type) => `${type === "sliceStateSet" ? 2 : 1} ${type}`);
      expect(run.stdout).toContain(`imported ${counts.join(", ")} into`);
      const again = await dalbo(into, ["facts", "export", "again.zip", ...viaRelay()], env);
      expect(again).toMatchObject({ code: 0 });
      // Its files: the manifest names the fake's repo, where a test's folder has none.
      expect(textsOf(new Uint8Array(await readFile(join(into, "again.zip"))))).toEqual(
        textsOf(zip),
      );
    },
    SPAWNS_MS,
  );
});
