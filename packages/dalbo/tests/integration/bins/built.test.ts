import { cp, mkdir, readdir, readFile, rename, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FilePath, filePathSchema, JSONL_FS } from "dalbo-facts";
import { beforeAll, describe, expect, it } from "vitest";
import { toolInputSchema } from "#src/adapters/ports.ts";
import {
  buildIn,
  buildInto,
  COMMIT,
  outsideLibraries,
  PACKAGE,
} from "#tests/helpers/git/builtDalbo.ts";
import { noGit } from "#tests/helpers/git/noGit.ts";
import { AS, type initJson, passed, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { dalboAt, freshWorkspace } from "#tests/helpers/realDalbo.ts";
import { relayForTests } from "#tests/helpers/across/relay/relayForTests.ts";

/**
 * dalbo built for real, by `bin/build.ts`, put in a folder outside the repo, and run there (slice-045b): each test takes a copy of
 * the one build.
 */

/** Each test starts a built dalbo several times. */
const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();

/** The one build. */
const DIST = filePathSchema.parse(join(tempFolder("dalbo-built-"), "dist"));

beforeAll(async () => {
  passed(await buildInto(DIST));
}, SPAWNS_MS);

/** The build as another repo would have it: `node_modules/dalbo/dist`, its libraries beside it. */
const installed = async () => {
  const modules = join(tempFolder("dalbo-installed-"), "node_modules");
  const dist = filePathSchema.parse(join(modules, "dalbo", "dist"));
  await cp(DIST, dist, { recursive: true });
  // As an install has it: it's how a build knows its package, whose cache is kept beside `dist/`.
  await cp(join(PACKAGE, "package.json"), join(modules, "dalbo", "package.json"));
  const libraries = await outsideLibraries();
  for (const name of libraries) {
    await mkdir(join(modules, name, ".."), { recursive: true });
    await symlink(join(PACKAGE, "node_modules", name), join(modules, name));
  }
  const bin = (name: "dalbo" | "pollHook") =>
    filePathSchema.parse(join(dist, "app", "bin", `${name}.mjs`));
  return { dist, dalbo: bin("dalbo"), pollHook: bin("pollHook") };
};

const filesIn = async (folder: FilePath) => (await readdir(folder, { recursive: true })).toSorted();

const onlyFilesIn = async (folder: FilePath) =>
  (await readdir(folder, { recursive: true, withFileTypes: true })).filter((entry) =>
    entry.isFile(),
  );

describe("a build", { timeout: SPAWNS_MS, tags: ["slice:045b"] }, () => {
  it("holds the same, built again in another folder, and says so", async () => {
    // Arrange
    const again = filePathSchema.parse(join(tempFolder("dalbo-built-"), "elsewhere"));

    // Act
    const { stdout } = passed(await buildInto(again));

    // Assert
    const [one, two] = [await buildIn(DIST), await buildIn(again)];
    expect(two).toEqual({ ...one, builtAt: two.builtAt });
    expect(one).toMatchObject({ commit: COMMIT, from: "landed" });
    expect(await filesIn(again)).toEqual(await filesIn(DIST));
    expect(one.files, "every file but build.json is hashed").toBe(
      (await onlyFilesIn(DIST)).length - 1,
    );
    expect(stdout).toContain(`from ${COMMIT}, which landed on main; content ${one.content}`);
  });

  it("isn't of what landed with the lockfile changed, though dalbo's own folders aren't", async () => {
    // Arrange
    const folder = filePathSchema.parse(join(tempFolder("dalbo-built-"), "dist"));

    // Act
    passed(await buildInto(folder, "changed"));

    // Assert
    expect(await buildIn(folder)).toMatchObject({ commit: COMMIT, from: "uncommitted" });
  });

  it("is never made in a folder that holds something, which is left as it was", async () => {
    // Arrange
    const folder = filePathSchema.parse(tempFolder("dalbo-kept-"));
    await writeFile(join(folder, "mine.txt"), "mine");

    // Act
    const { code, stderr } = await buildInto(folder);

    // Assert
    expect(code).toBe(1);
    expect(stderr).toContain("isn't empty");
    expect(await readdir(folder)).toEqual(["mine.txt"]);
  });
});

describe(
  "a build, installed outside the repo",
  { timeout: SPAWNS_MS, tags: ["slice:045b"] },
  () => {
    it.for<Parameters<typeof initJson>[1] | "sqlite" | "evolu" | "parity">([
      "sqlite",
      "evolu",
      JSONL_FS,
      "parity",
      "trio",
    ])(
      "sets up a store, writes and reads it, and changes nothing of its own: %s",
      async (store) => {
        // Arrange
        const [{ dist, dalbo }, workspace, git] = [
          await installed(),
          await freshWorkspace(),
          await noGit(),
        ];
        const before = await filesIn(dist);
        const env = { ...AS, ...git.on };
        const root = store === JSONL_FS || store === "trio" ? ["--root", rootOf(workspace)] : [];

        // Act
        passed(await dalboAt(dalbo, workspace, ["init", "--store", store, ...root], env));
        passed(
          await dalboAt(dalbo, workspace, ["slice", "add", "--name", "one", ...viaRelay()], env),
        );
        const slices = passed(await dalboAt(dalbo, workspace, ["slices", ...viaRelay()], env));

        // Assert
        expect(slices.stdout).toBe("slice-001  -  -  one\n");
        expect(await filesIn(dist)).toEqual(before);
        expect(await git.asked(), "git was run").toEqual([]);
      },
    );
  },
);

describe(
  "a build says which it is, installed outside the repo",
  { timeout: SPAWNS_MS, tags: ["slice:045b"] },
  () => {
    it("says which it is, and keeps its commit with what it runs", async () => {
      // Arrange
      const [{ dist, dalbo }, workspace] = [await installed(), await freshWorkspace()];
      const { builtAt, content } = await buildIn(dist);

      // Act
      const version = await dalboAt(dalbo, workspace, ["--version"]);
      passed(
        await dalboAt(
          dalbo,
          workspace,
          ["init", "--store", JSONL_FS, "--root", rootOf(workspace)],
          AS,
        ),
      );

      // Assert
      expect(version).toMatchObject({ code: 0, stderr: "" });
      expect(version.stdout).toContain(`built ${builtAt} from ${COMMIT}, which landed on main`);
      expect(version.stdout).toContain(content);
      const store = join(rootOf(workspace), "store");
      const logs = (await readdir(store, { recursive: true })).filter((name) =>
        name.endsWith("jsonl"),
      );
      const kept = await Promise.all(logs.map((name) => readFile(join(store, name), "utf8")));
      expect(kept.join("\n")).toContain(`"dalboVersion":"${COMMIT}"`);
    });

    it("knows it's a build with its build.json gone, and that it can't say which", async () => {
      // Arrange
      const [{ dist, dalbo }, workspace] = [await installed(), await freshWorkspace()];
      await rm(join(dist, "build.json"));

      // Act
      const { stdout } = await dalboAt(dalbo, workspace, ["--version"]);

      // Assert
      expect(stdout).toMatch(
        /^dalbo, a build that can't say which it is: .*build\.json can't be read/u,
      );
    });
  },
);

describe("a build's poll hook", { timeout: SPAWNS_MS, tags: ["slice:045b"] }, () => {
  it("starts the dalbo beside it from its poll hook", async () => {
    // Arrange
    const [{ dalbo, pollHook }, workspace] = [await installed(), await freshWorkspace()];
    const input = toolInputSchema.parse(JSON.stringify({ prompt: "/dalbo poll --self" }));
    await rename(dalbo, `${dalbo}.gone`);
    await writeFile(dalbo, 'process.stdout.write("the one beside it\\n");\n');

    // Act
    const { stdout } = await dalboAt(
      pollHook,
      workspace,
      [],
      { ...AS, DALBO_CLANKER: "cl-rv1" },
      input,
    );

    // Assert
    expect(stdout).toContain("the one beside it");
  });
});
