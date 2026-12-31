import { branchNameSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import {
  anyFile,
  commitOf,
  committed,
  name,
  names,
  notTheJournal,
  paths,
  stagedTree,
  subject,
  text,
  treeOf,
  treeOfWhat,
  WORLDS,
  written,
} from "#tests/integration/pairs/checkpoints/worlds.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * G-SAME (slice-033b's contract, "The seams"; cl-rv1's verification): git's adapter, over the stand-in, and the fake the
 * unit tests rest on, each held to one set of cases. What git itself does with the same words is read by hand (H2).
 */

describe.each(WORLDS)(
  "G-SAME, %s: the looks",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("state: the branch, or none; a merge; what's staged, in byte order", async () => {
      // Arrange
      const { checkpoints, git, top } = await make();

      // Act, Assert
      await expect(checkpoints.state(top)).resolves.toStrictEqual({
        branch: "records",
        merging: false,
        staged: [],
      });

      // Arrange
      await git.branch(branchNameSchema.parse("main"));
      await git.merging(true);
      await written(git, "é.md", "b.md", "a/z.md", "Z.md", "not staged.md");
      for (const file of names("é.md", "b.md", "a/z.md", "Z.md")) await git.stage(file);

      // Act, Assert
      const state = await checkpoints.state(top);
      expect(state).toStrictEqual({
        branch: "main",
        merging: true,
        staged: names("Z.md", "a/z.md", "b.md", "é.md"),
      });

      // Arrange
      await git.branch(null);

      // Act, Assert
      const { branch } = await checkpoints.state(top);
      expect(branch).toBeNull();
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: what's changed",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("changed: a new, a changed and a removed file, and a folder with one in it; not the rest", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "docs/same.md", "docs/changed.md", "gone.md", "quiet/same.md");
      await git.file(name("docs/changed.md"), text("changed\n"));
      await git.file(name("gone.md"), null);
      await written(git, "new.md", "docs2/new.md");
      const asked = [
        "new.md",
        "gone.md",
        "docs/same.md",
        "docs/changed.md",
        "docs",
        "quiet",
        "none",
      ];

      // Act, Assert
      const changed = await checkpoints.changed(top, paths(...asked));
      expect(changed).toStrictEqual(paths("docs", "docs/changed.md", "gone.md", "new.md"));
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: a staging, then its commit",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("stage: what's changed under the paths, a removal too, each once; then the commit has just that", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "docs/changed.md", "docs/gone.md", "other.md");
      await git.file(name("docs/changed.md"), text("changed\n"));
      await git.file(name("docs/gone.md"), null);
      await written(git, "docs/deep/new.md", "docs2/new.md");
      await git.file(name("other.md"), text("changed, and not asked for\n"));

      // Act
      const staging = await checkpoints.stage(
        top,
        paths("docs", "docs/changed.md", "docs"),
        anyFile,
      );

      // Assert
      expect(staging).toMatchObject({ is: "staged", files: 3 });
      const staged = await git.staged();
      expect(staged).toStrictEqual(names("docs/changed.md", "docs/deep/new.md", "docs/gone.md"));

      // Act
      const made = await checkpoints.commit(top, subject(), treeOf(staging));

      // Assert
      expect(commitOf(made)).toMatch(/^[0-9a-f]{40}$/u);
      await expect(git.staged()).resolves.toStrictEqual([]);
      const commits = await git.commits();
      const last = commits.at(-1);
      expect(last?.subject).toBe(subject());
      expect(Object.fromEntries(last?.files ?? [])).toStrictEqual({
        "docs/changed.md": "changed\n",
        "docs/deep/new.md": "docs/deep/new.md, as first written\n",
        "other.md": "other.md, as first written\n",
      });
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: what a staging leaves out",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("stage: what `may` refuses is left out, inside a folder and by its own name", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "store/journal.jsonl", "store/a.log.jsonl", "store/deep/b.log.jsonl");

      // Act, Assert
      await expect(
        checkpoints.stage(top, paths("store/journal.jsonl"), notTheJournal),
      ).resolves.toStrictEqual({
        is: "nothing",
      });
      await expect(git.staged()).resolves.toStrictEqual([]);

      // Act
      await treeOfWhat(world, paths("store", "store/journal.jsonl"), notTheJournal);

      // Assert
      const staged = await git.staged();
      expect(staged).toStrictEqual(names("store/a.log.jsonl", "store/deep/b.log.jsonl"));
    });

    it("stage: nothing changed under the paths, with another file changed: nothing, and none staged", async () => {
      // Arrange
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "docs/same.md");
      await written(git, "other.md");

      // Act, Assert
      for (const asked of [paths("docs"), paths("none"), []]) {
        await expect(checkpoints.stage(top, asked, anyFile)).resolves.toStrictEqual({
          is: "nothing",
        });
        await expect(git.staged()).resolves.toStrictEqual([]);
      }
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: a staging's odd names",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("stage: a name's never a pattern, and one with a line break goes by its folder", async () => {
      // Arrange
      const world = await make();
      const { git, checkpoints, top } = world;
      const odd = ["docs/*.md", ":(top)x", "a name.md", "in/two\nlines.md", "in/two\u2028more.md"];
      await written(git, ...odd, "docs/a.md", "x", "out/two\nlines.md");

      // Act
      await stagedTree(world, paths("docs/*.md", ":(top)x", "a name.md", "in"));

      // Assert
      const staged = await git.staged();
      expect(staged).toStrictEqual(
        names(":(top)x", "a name.md", "docs/*.md", "in/two\nlines.md", "in/two\u2028more.md"),
      );

      // Act, Assert
      const state = await checkpoints.state(top);
      await expect(git.staged()).resolves.toStrictEqual(state.staged);
    });
  },
);
