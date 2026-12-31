import { existsSync } from "node:fs";
import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { dalbo, relayForTests, setUpWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";

/** Each case spawns dalbo up to six times, one making the pair. */
const SPAWNS_MS = 90_000;
const viaRelay = relayForTests();
const AS = { DALBO_AUTHOR: "devalbo" };

const sqliteOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(storeOf(workspace), "dalbo-db.sqlite"));

/** The pair set up, a slice added to both. */
const withASlice = async (): Promise<FilePath> => {
  const workspace = await setUpWorkspace("parity");
  const added = await dalbo(workspace, ["slice", "add", "--name", "a slice", ...viaRelay()], AS);
  expect(added).toMatchObject({ code: 0 });
  return workspace;
};

const slices = (workspace: FilePath) => dalbo(workspace, ["slices", ...viaRelay()], AS);
const copy = (workspace: FilePath) => dalbo(workspace, ["facts", "copy", ...viaRelay()], AS);

describe("facts copy fills a lost store, on real files (choice 9)", () => {
  it(
    "fills a lost SQLite file from Evolu, every other command refused until it has",
    async () => {
      const workspace = await withASlice();
      await rm(sqliteOf(workspace));
      const listed = await slices(workspace);
      expect(listed.stdout).toMatch(/STORE_MISSING: dalbo-db.sqlite isn't in/u);
      const copied = await copy(workspace);
      expect(copied).toMatchObject({ code: 0 });
      expect(copied.stdout).toMatch(
        /^dalbo: made dalbo-db.sqlite again, filled from the others$/mu,
      );
      expect(copied.stdout).toMatch(/^dalbo: copied sliceAdded slice-001 [\w-]{8} to sqlite$/mu);
      const again = await slices(workspace);
      expect(again.stdout).toMatch(/slice-001/u);
      expect(existsSync(join(storeOf(workspace), "dalbo-store-filling"))).toBe(false);
    },
    SPAWNS_MS,
  );

  it(
    "leaves one stopped partway still missing, not unlisted, and the next copy starts again",
    async () => {
      const workspace = await withASlice();
      await rm(sqliteOf(workspace));
      const left = join(storeOf(workspace), "dalbo-store-filling");
      await mkdir(left);
      await writeFile(join(left, "dalbo-db.sqlite"), "part of a store");
      const listed = await slices(workspace);
      expect(listed.stdout).toMatch(/STORE_MISSING: dalbo-db.sqlite isn't in/u);
      await expect(copy(workspace)).resolves.toMatchObject({ code: 0 });
      const again = await slices(workspace);
      expect(again.stdout).toMatch(/slice-001/u);
      expect(existsSync(left)).toBe(false);
    },
    SPAWNS_MS,
  );
});

describe("facts copy on real files: a file set aside (choice 9)", () => {
  it(
    "fills an unreadable SQLite file once it's set aside, its -wal and -shm too, by each mv its refusal prints",
    async () => {
      const workspace = await withASlice();
      await writeFile(sqliteOf(workspace), "x".repeat(200));
      await writeFile(`${sqliteOf(workspace)}-wal`, "y".repeat(200));
      const refused = await slices(workspace);
      const moves = [...refused.stdout.matchAll(/mv "([^"]+)" "([^"]+)"/gu)];
      expect(moves.map((move) => move[1])).toStrictEqual(
        ["", "-wal", "-shm"].map((beside) => `${sqliteOf(workspace)}${beside}`),
      );
      await Promise.all(moves.map((move) => rename(move[1] ?? "", move[2] ?? "")));
      await expect(copy(workspace)).resolves.toMatchObject({ code: 0 });
      const listed = await slices(workspace);
      expect(listed.stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );
});

describe("facts copy on real files: Evolu lost, one store (choice 9)", () => {
  it(
    "makes a lost Evolu folder again, the author's own facts copied back under new secrets",
    async () => {
      const workspace = await withASlice();
      await rm(join(storeOf(workspace), "dalbo-db-evolu"), { recursive: true });
      const listed = await slices(workspace);
      expect(listed.stdout).toMatch(/its secrets went with it/u);
      const copied = await copy(workspace);
      expect(copied.stdout).toMatch(/^dalbo: copied sliceAdded slice-001 [\w-]{8} to evolu$/mu);
      const again = await slices(workspace);
      expect(again.stdout).toMatch(/slice-001/u);
    },
    SPAWNS_MS,
  );

  it(
    "says there's nothing to copy between with one store, the folder unchanged",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const names = await readdir(storeOf(workspace));
      const before = names.toSorted();
      const said = await dalbo(workspace, ["facts", "copy"], AS);
      expect(said).toMatchObject({
        code: 0,
        stdout: "dalbo: nothing to copy between: the store is one\n",
      });
      const after = await readdir(storeOf(workspace));
      expect(after.toSorted()).toStrictEqual(before);
    },
    SPAWNS_MS,
  );
});
