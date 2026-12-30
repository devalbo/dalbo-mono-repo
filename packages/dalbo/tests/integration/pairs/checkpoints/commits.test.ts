import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import {
  anyFile,
  committed,
  lastFiles,
  name,
  names,
  paths,
  refusalOf,
  stagedTree,
  subject,
  text,
  WORLDS,
  written,
} from "#tests/integration/pairs/checkpoints/worlds.ts";
import { systemWordsSchema } from "dalbo-version-control";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * G-SAME (slice-033b's contract, "The seams"; cl-rv1's verification): git's adapter, over the stand-in, and the fake the
 * unit tests rest on, each held to one set of cases. What git itself does with the same words is read by hand (H2).
 */

describe.each(WORLDS)(
  "G-SAME, %s: a commit",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("commit: another file staged since, before the commit's own look: changed, all still staged", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "mine.md", "theirs.md");
      const tree = await stagedTree(world, paths("mine.md"));
      await git.beforeCommit(() => git.stage(name("theirs.md")));

      // Act, Assert
      await expect(checkpoints.commit(top, subject(), tree)).resolves.toStrictEqual({
        is: "changed",
      });
      const staged = await git.staged();
      expect(staged).toStrictEqual(names("mine.md", "theirs.md"));
      await expect(git.commits()).resolves.toStrictEqual([]);
    });

    it("commit: a file changed in the folder since it was staged: committed as it was staged", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "mine.md");
      const tree = await stagedTree(world, paths("mine.md"));
      await git.beforeCommit(() => git.file(name("mine.md"), text("written since\n")));

      // Act, Assert
      await expect(checkpoints.commit(top, subject(), tree)).resolves.toMatchObject({
        is: "committed",
      });
      const commits = await git.commits();
      expect(commits.at(-1)?.files.get(name("mine.md"))).toContain("as first written");
      const changed = await checkpoints.changed(top, paths("mine.md"));
      expect(changed).toStrictEqual(paths("mine.md"));
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: refused, and busy",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("commit: a hook's refusal, its words given, all still staged; then unstage, the files as they are", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "kept.md");
      await written(git, "mine.md");
      const words = systemWordsSchema.parse("no kind\nsee the hook");
      await git.refusing(words);

      // Act
      const tree = await stagedTree(world, paths("mine.md"));
      const refused = await checkpoints.commit(top, subject(), tree);

      // Assert
      expect(refusalOf(refused)).toBe(words);
      const staged = await git.staged();
      expect(staged).toStrictEqual(names("mine.md"));

      // Act, Assert
      await expect(checkpoints.unstage(top)).resolves.toBe("unstaged");
      await expect(git.staged()).resolves.toStrictEqual([]);
      await expect(lastFiles(git)).resolves.toStrictEqual(names("kept.md"));
      const changed = await checkpoints.changed(top, paths("mine.md", "kept.md"));
      expect(changed).toStrictEqual(paths("mine.md"));
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: busy",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("busy: at the staging, at the commit and at the unstaging, and nothing's lost by it", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "mine.md");
      await git.busy(true);

      // Act, Assert
      await expect(checkpoints.stage(top, paths("mine.md"), anyFile)).resolves.toStrictEqual({
        is: "busy",
        stillStaged: false,
      });
      await expect(git.staged()).resolves.toStrictEqual([]);
      // Looking takes no lock of git's.
      const changed = await checkpoints.changed(top, paths("mine.md"));
      expect(changed).toStrictEqual(paths("mine.md"));

      // Arrange
      await git.busy(false);
      const tree = await stagedTree(world, paths("mine.md"));
      await git.busy(true);

      // Act, Assert
      await expect(checkpoints.commit(top, subject(), tree)).resolves.toStrictEqual({ is: "busy" });
      await expect(checkpoints.unstage(top)).resolves.toBe("busy");
      const staged = await git.staged();
      expect(staged).toStrictEqual(names("mine.md"));

      // Arrange
      await git.busy(false);

      // Act, Assert
      await expect(checkpoints.commit(top, subject(), tree)).resolves.toMatchObject({
        is: "committed",
      });
    });
  },
);
