import {
  chmod,
  cp,
  mkdir,
  readdir,
  readFile,
  realpath,
  stat,
  symlink,
  utimes,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import {
  dalboAt,
  freshFolder,
  freshWorkspace,
  type RealRun,
  setUpWorkspace,
} from "#tests/helpers/realDalbo.ts";

/**
 * Node's compile cache, turned on by dalbo's own bins (slice-031c, CACHE-1 to 6 and 8). Each test has a copy of the package
 * to damage or edit, which no command makes, so they're no scenarios. The copy's `node_modules` is a folder of its own with links in
 * it: a link itself, and its cache would be the worktree's, damaged under every other test (cl-rp1/254#6).
 * Each spawns dalbo several times, more than one of them with no cache: a program's limit.
 */

const PACKAGE = join(import.meta.dirname, "..", "..", "..");

/** What a test does with its copy. */
interface Copy {
  readonly bin: FilePath;
  readonly cache: FilePath;
  readonly src: FilePath;
}

const copyOfDalbo = async (): Promise<Copy> => {
  const at = await freshFolder();
  for (const part of ["bin", "src", "schemas", "defaults", "package.json"])
    await cp(join(PACKAGE, part), join(at, part), { recursive: true });
  await mkdir(join(at, "node_modules"));
  for (const name of await readdir(join(PACKAGE, "node_modules")))
    if (!name.startsWith("."))
      await symlink(join(PACKAGE, "node_modules", name), join(at, "node_modules", name));
  return {
    bin: filePathSchema.parse(join(at, "bin", "dalbo.ts")),
    cache: filePathSchema.parse(join(at, "node_modules", ".cache", "dalbo")),
    src: filePathSchema.parse(join(at, "src")),
  };
};

const OFF = { NODE_DISABLE_COMPILE_CACHE: "1" };

/** What `help` prints with no cache: what every run here is held to, stderr and exit too. */
const helpWithout = async ({ bin }: Copy, workspace: FilePath): Promise<RealRun> => {
  const help = await dalboAt(bin, workspace, ["help"], OFF);
  expect(help).toMatchObject({ code: 0, stderr: "" });
  expect(help.stdout).toMatch(/^usage:/u);
  return help;
};

const filesIn = async (folder: FilePath) =>
  (await readdir(folder, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

/** Half of `files` cut short and half with their middles written over: a run killed as it wrote, and a disk gone wrong. */
const damage = async (files: Awaited<ReturnType<typeof filesIn>>) => {
  for (const [i, file] of files.entries()) {
    const was = await readFile(file);
    const half = Math.floor(was.length / 2);
    await writeFile(file, i % 2 === 0 ? was.subarray(0, half) : was.fill(7, half));
  }
};

/** dalbo's other bins, and how each exits, given nothing to read. */
type OtherBin = readonly ["commitMsg.ts" | "scrubCheck.ts" | "pollHook.ts", RealRun["code"]];
const OTHER_BINS: readonly OtherBin[] = [
  ["commitMsg.ts", 2],
  ["scrubCheck.ts", 2],
  ["pollHook.ts", 0],
];

describe(
  "dalbo with Node's compile cache",
  { timeout: PROGRAM_LIMIT_MS, tags: ["slice:031c"] },
  () => {
    it(
      "prints the same from an empty cache, and from a full one",
      { tags: ["test-id:I-CACHE-1"] },
      async () => {
        // Arrange
        const copy = await copyOfDalbo();
        const workspace = await setUpWorkspace();
        const without = await helpWithout(copy, workspace);
        const slices = await dalboAt(copy.bin, workspace, ["slices", "--author", "devalbo"], OFF);
        await expect(stat(copy.cache)).rejects.toThrow("ENOENT");

        // Act, Assert
        expect(await dalboAt(copy.bin, workspace, ["help"])).toEqual(without);
        expect((await filesIn(copy.cache)).length).toBeGreaterThan(0);
        expect(await dalboAt(copy.bin, workspace, ["help"])).toEqual(without);
        expect(await dalboAt(copy.bin, workspace, ["slices", "--author", "devalbo"])).toStrictEqual(
          slices,
        );
      },
    );

    it(
      "prints the same with every file of it damaged",
      { tags: ["test-id:I-CACHE-2"] },
      async () => {
        // Arrange
        const copy = await copyOfDalbo();
        const workspace = await freshWorkspace();
        const without = await helpWithout(copy, workspace);
        await dalboAt(copy.bin, workspace, ["help"]);
        const files = await filesIn(copy.cache);
        expect(files.length).toBeGreaterThan(0);
        await damage(files);

        // Act, Assert
        expect(await dalboAt(copy.bin, workspace, ["help"])).toStrictEqual(without);
      },
    );
  },
);

describe(
  "a compile cache that can't be used",
  { timeout: PROGRAM_LIMIT_MS, tags: ["slice:031c"] },
  () => {
    it(
      "goes on without one it can't write, or can't make",
      { tags: ["test-id:I-CACHE-3"] },
      async () => {
        // Arrange
        const copy = await copyOfDalbo();
        const workspace = await freshWorkspace();
        const without = await helpWithout(copy, workspace);
        await mkdir(copy.cache, { recursive: true });
        await chmod(copy.cache, 0o555);

        // Act, Assert
        expect(await dalboAt(copy.bin, workspace, ["help"])).toStrictEqual(without);
        expect(await readdir(copy.cache)).toEqual([]);

        // Arrange
        const other = await copyOfDalbo();
        await writeFile(
          join(other.cache, "..", "..", ".cache"),
          "a file, where its folder would be",
        );

        // Act, Assert
        expect(await dalboAt(other.bin, workspace, ["help"])).toEqual(without);
      },
    );
  },
);

describe(
  "a compile cache that eight fill at once",
  { timeout: PROGRAM_LIMIT_MS, tags: ["slice:031c"] },
  () => {
    it(
      "prints the same from eight at once, the cache empty",
      { tags: ["test-id:I-CACHE-4"] },
      async () => {
        // Arrange
        const copy = await copyOfDalbo();
        const workspace = await freshWorkspace();
        const without = await helpWithout(copy, workspace);

        // Act
        const runs = await Promise.all(
          Array.from({ length: 8 }, () => dalboAt(copy.bin, workspace, ["help"])),
        );

        // Assert
        expect(runs).toEqual(runs.map(() => without));

        // Act, Assert
        expect(await dalboAt(copy.bin, workspace, ["help"])).toStrictEqual(without);
      },
    );
  },
);

describe(
  "what's run with a compile cache",
  { timeout: PROGRAM_LIMIT_MS, tags: ["slice:031c"] },
  () => {
    it(
      "runs a file as edited, its length and its time the same",
      { tags: ["test-id:I-CACHE-5"] },
      async () => {
        // Arrange
        const copy = await copyOfDalbo();
        const workspace = await freshWorkspace();
        await dalboAt(copy.bin, workspace, ["help"]);
        expect((await dalboAt(copy.bin, workspace, ["help"])).stdout).toContain("a piece of work");
        const file = join(copy.src, "catalog/commands/groups.ts");
        const [was, { atime, mtime }] = [await readFile(file, "utf8"), await stat(file)];
        const now = was.replace("a piece of work", "a niece of work");
        expect(now).not.toBe(was);
        await writeFile(file, now);
        await utimes(file, atime, mtime);

        // Act
        const edited = await dalboAt(copy.bin, workspace, ["help"]);

        // Assert
        expect(edited.stdout).toContain("a niece of work");
        expect(edited.stdout).not.toContain("a piece of work");
      },
    );
  },
);

describe(
  "what's said of a compile cache, and where it is",
  { timeout: PROGRAM_LIMIT_MS, tags: ["slice:031c"] },
  () => {
    it("is said with the timings, on or off", { tags: ["test-id:I-CACHE-6"] }, async () => {
      // Arrange
      const copy = await copyOfDalbo();
      const workspace = await freshWorkspace();
      const timed = { DALBO_TIMINGS: "1" };

      // Act
      const on = await dalboAt(copy.bin, workspace, ["help"], timed);

      // Assert
      expect(on.stderr).toMatch(/\n {2}compile cache: on\n$/u);

      // Act
      const off = await dalboAt(copy.bin, workspace, ["help"], { ...timed, ...OFF });

      // Assert
      expect(off.stderr).toMatch(/\n {2}compile cache: off\n$/u);
      expect(off.stdout).toBe(on.stdout);
    });

    it("is kept in the package's own node_modules", { tags: ["test-id:I-CACHE-8"] }, async () => {
      // Arrange
      const copy = await copyOfDalbo();
      const workspace = await freshWorkspace();

      // Act
      await dalboAt(copy.bin, workspace, ["help"]);

      // Assert
      const real = await realpath(copy.cache);
      expect(real).toBe(
        join(await realpath(join(copy.src, "..")), "node_modules", ".cache", "dalbo"),
      );
      // Its own files' too, and not only those it links to: some hundreds, where Node keeps one a file.
      expect((await filesIn(copy.cache)).length).toBeGreaterThan(200);
      expect(await readdir(workspace)).not.toContain("node_modules");
    });
  },
);

describe(
  "dalbo's other bins, with a compile cache",
  { timeout: PROGRAM_LIMIT_MS, tags: ["slice:039"] },
  () => {
    // Given nothing to read, each says its usage or nothing at all: what's asked here is where its cache is.
    it.for(OTHER_BINS)(
      "%s keeps one in the same place, and says the same with it",
      { tags: ["test-id:I-CACHE-9"] },
      async ([name, code]) => {
        // Arrange
        const copy = await copyOfDalbo();
        const workspace = await freshWorkspace();
        const bin = filePathSchema.parse(join(copy.bin, "..", name));
        const without = await dalboAt(bin, workspace, [], OFF);
        expect(without.code).toBe(code);
        await expect(stat(copy.cache)).rejects.toThrow("ENOENT");

        // Act, Assert
        expect(await dalboAt(bin, workspace, [])).toEqual(without);
        expect((await filesIn(copy.cache)).length).toBeGreaterThan(0);
        expect(await dalboAt(bin, workspace, [])).toEqual(without);
      },
    );
  },
);
