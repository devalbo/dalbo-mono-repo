import { delimiter } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { nodeProcesses } from "#src/adapters/node.ts";
import { type FilePath, filePathSchema, fileTextSchema, branchNameSchema } from "dalbo-facts";
import { gitCheckpoints } from "#src/commits/checkpoint.ts";
import {
  type ChangedFile,
  changedFileSchema,
  checkpointPathSchema,
  type Checkpoints,
  checkpointSubjectSchema,
  gitWordsSchema,
  type MayStage,
  type StagedTree,
} from "#src/commits/checkpoint.contract.ts";
import type { GitByHand } from "#tests/helpers/git/gitByHand.ts";
import { memoryCheckpoints } from "#tests/helpers/git/memoryCheckpoints.ts";
import { standInRepo } from "#tests/helpers/git/standIn/standInRepo.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * G-SAME (slice-033b's contract, "The seams"; cl-rv1's verification): git's adapter, over the stand-in, and the fake the
 * unit tests rest on, each held to one set of cases. What git itself does with the same words is read by hand (H2).
 */

interface World {
  readonly top: FilePath;
  readonly git: GitByHand;
  readonly checkpoints: Checkpoints;
}

const overTheStandIn = async (): Promise<World> => {
  const { top, path, git } = await standInRepo(filePathSchema.parse(tempFolder("dalbo-test-")));
  vi.stubEnv("PATH", `${path}${delimiter}${process.env["PATH"] ?? ""}`);
  return { top, git, checkpoints: gitCheckpoints(nodeProcesses) };
};
const inMemory = (): Promise<World> =>
  Promise.resolve().then(() => ({ top: filePathSchema.parse("/records"), ...memoryCheckpoints() }));

afterEach(() => {
  vi.unstubAllEnvs();
});

const name = (raw: unknown) => changedFileSchema.parse(raw);
const names = (...raw: readonly unknown[]) => raw.map((each) => name(each));
const paths = (...raw: readonly unknown[]) => raw.map((each) => checkpointPathSchema.parse(each));
const text = (raw: unknown) => fileTextSchema.parse(raw);
const subject = (raw = "slice-001 records: one") => checkpointSubjectSchema.parse(raw);
const ANY: MayStage = () => true;
const NOT_THE_JOURNAL: MayStage = (file) => file !== "store/journal.jsonl";

const written = async (git: GitByHand, ...files: readonly unknown[]): Promise<void> => {
  for (const file of files) await git.file(name(file), text(`${String(file)}, as first written\n`));
};

/** What was staged, by its tree; anything else fails, saying what came back. */
const stagedTree = async (
  { checkpoints, top }: World,
  asked: ReturnType<typeof paths>,
  may = ANY,
): Promise<StagedTree> => {
  const staging = await checkpoints.stage(top, asked, may);
  if (staging.is !== "staged") throw new Error(`not staged: ${JSON.stringify(staging)}`);
  return staging.tree;
};

/** `files` written and committed, so what comes after is a change to them. */
const committed = async (world: World, ...files: readonly unknown[]): Promise<void> => {
  await written(world.git, ...files);
  const tree = await stagedTree(world, paths(...files));
  expect(await world.checkpoints.commit(world.top, subject("before"), tree)).toMatchObject({
    is: "committed",
  });
};

const lastFiles = async (git: GitByHand): Promise<readonly ChangedFile[]> => [
  ...((await git.commits()).at(-1)?.files.keys() ?? []),
];

const WORLDS = [
  ["git's adapter, over the stand-in", overTheStandIn],
  ["the fake in memory", inMemory],
] as const;

describe.each(WORLDS)(
  "G-SAME, %s: the looks",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("state: the branch, or none; a merge; what's staged, in byte order", async () => {
      const { checkpoints, git, top } = await make();
      expect(await checkpoints.state(top)).toEqual({
        branch: "records",
        merging: false,
        staged: [],
      });
      await git.branch(branchNameSchema.parse("main"));
      await git.merging(true);
      await written(git, "é.md", "b.md", "a/z.md", "Z.md", "not staged.md");
      for (const file of names("é.md", "b.md", "a/z.md", "Z.md")) await git.stage(file);
      expect(await checkpoints.state(top)).toEqual({
        branch: "main",
        merging: true,
        staged: names("Z.md", "a/z.md", "b.md", "é.md"),
      });
      await git.branch(null);
      expect((await checkpoints.state(top)).branch).toBeNull();
    });

    it("changed: a new, a changed and a removed file, and a folder with one in it; not the rest", async () => {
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
      expect(await checkpoints.changed(top, paths(...asked))).toEqual(
        paths("docs", "docs/changed.md", "gone.md", "new.md"),
      );
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: a staging, then its commit",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("stage: what's changed under the paths, a removal too, each once; then the commit has just that", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "docs/changed.md", "docs/gone.md", "other.md");
      await git.file(name("docs/changed.md"), text("changed\n"));
      await git.file(name("docs/gone.md"), null);
      await written(git, "docs/deep/new.md", "docs2/new.md");
      await git.file(name("other.md"), text("changed, and not asked for\n"));
      const staging = await checkpoints.stage(top, paths("docs", "docs/changed.md", "docs"), ANY);
      expect(staging).toMatchObject({ is: "staged", files: 3 });
      expect(await git.staged()).toEqual(
        names("docs/changed.md", "docs/deep/new.md", "docs/gone.md"),
      );
      if (staging.is !== "staged") return;
      const made = await checkpoints.commit(top, subject(), staging.tree);
      expect(made.is === "committed" && made.commit).toMatch(/^[0-9a-f]{40}$/u);
      expect(await git.staged()).toEqual([]);
      const last = (await git.commits()).at(-1);
      expect(last?.subject).toBe(subject());
      expect([...(last?.files ?? [])].toSorted(([one], [other]) => (one < other ? -1 : 1))).toEqual(
        [
          ["docs/changed.md", "changed\n"],
          ["docs/deep/new.md", "docs/deep/new.md, as first written\n"],
          ["other.md", "other.md, as first written\n"],
        ],
      );
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: what a staging leaves out",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("stage: what `may` refuses is left out, inside a folder and by its own name", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "store/journal.jsonl", "store/a.log.jsonl", "store/deep/b.log.jsonl");
      expect(await checkpoints.stage(top, paths("store/journal.jsonl"), NOT_THE_JOURNAL)).toEqual({
        is: "nothing",
      });
      expect(await git.staged()).toEqual([]);
      await stagedTree(world, paths("store", "store/journal.jsonl"), NOT_THE_JOURNAL);
      expect(await git.staged()).toEqual(names("store/a.log.jsonl", "store/deep/b.log.jsonl"));
    });

    it("stage: nothing changed under the paths, with another file changed: nothing, and none staged", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "docs/same.md");
      await written(git, "other.md");
      for (const asked of [paths("docs"), paths("none"), []]) {
        expect(await checkpoints.stage(top, asked, ANY)).toEqual({ is: "nothing" });
        expect(await git.staged()).toEqual([]);
      }
    });

    it("stage: a name's never a pattern, and one with a line break goes by its folder", async () => {
      const world = await make();
      const { git, checkpoints, top } = world;
      const odd = ["docs/*.md", ":(top)x", "a name.md", "in/two\nlines.md", "in/two\u2028more.md"];
      await written(git, ...odd, "docs/a.md", "x", "out/two\nlines.md");
      await stagedTree(world, paths("docs/*.md", ":(top)x", "a name.md", "in"));
      expect(await git.staged()).toEqual(
        names(":(top)x", "a name.md", "docs/*.md", "in/two\nlines.md", "in/two\u2028more.md"),
      );
      expect((await checkpoints.state(top)).staged).toEqual(await git.staged());
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: a commit",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("commit: another file staged since, before the commit's own look: changed, all still staged", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "mine.md", "theirs.md");
      const tree = await stagedTree(world, paths("mine.md"));
      await git.beforeCommit(() => git.stage(name("theirs.md")));
      expect(await checkpoints.commit(top, subject(), tree)).toEqual({ is: "changed" });
      expect(await git.staged()).toEqual(names("mine.md", "theirs.md"));
      expect(await git.commits()).toEqual([]);
    });

    it("commit: a file changed in the folder since it was staged: committed as it was staged", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "mine.md");
      const tree = await stagedTree(world, paths("mine.md"));
      await git.beforeCommit(() => git.file(name("mine.md"), text("written since\n")));
      expect(await checkpoints.commit(top, subject(), tree)).toMatchObject({ is: "committed" });
      expect((await git.commits()).at(-1)?.files.get(name("mine.md"))).toContain(
        "as first written",
      );
      expect(await checkpoints.changed(top, paths("mine.md"))).toEqual(paths("mine.md"));
    });
  },
);

describe.each(WORLDS)(
  "G-SAME, %s: refused, and busy",
  { tags: ["joins:checkpoints+its-fake"] },
  (_name, make) => {
    it("commit: a hook's refusal, its words given, all still staged; then unstage, the files as they are", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await committed(world, "kept.md");
      await written(git, "mine.md");
      const words = gitWordsSchema.parse("no kind\nsee the hook");
      await git.refusing(words);
      const tree = await stagedTree(world, paths("mine.md"));
      const refused = await checkpoints.commit(top, subject(), tree);
      expect(refused).toMatchObject({ is: "refused" });
      expect(refused.is === "refused" && refused.words.trim()).toBe(words);
      expect(await git.staged()).toEqual(names("mine.md"));
      expect(await checkpoints.unstage(top)).toBe("unstaged");
      expect(await git.staged()).toEqual([]);
      expect(await lastFiles(git)).toEqual(names("kept.md"));
      expect(await checkpoints.changed(top, paths("mine.md", "kept.md"))).toEqual(paths("mine.md"));
    });

    it("busy: at the staging, at the commit and at the unstaging, and nothing's lost by it", async () => {
      const world = await make();
      const { checkpoints, git, top } = world;
      await written(git, "mine.md");
      await git.busy(true);
      expect(await checkpoints.stage(top, paths("mine.md"), ANY)).toEqual({
        is: "busy",
        stillStaged: false,
      });
      expect(await git.staged()).toEqual([]);
      // Looking takes no lock of git's.
      expect(await checkpoints.changed(top, paths("mine.md"))).toEqual(paths("mine.md"));
      await git.busy(false);
      const tree = await stagedTree(world, paths("mine.md"));
      await git.busy(true);
      expect(await checkpoints.commit(top, subject(), tree)).toEqual({ is: "busy" });
      expect(await checkpoints.unstage(top)).toBe("busy");
      expect(await git.staged()).toEqual(names("mine.md"));
      await git.busy(false);
      expect(await checkpoints.commit(top, subject(), tree)).toMatchObject({ is: "committed" });
    });
  },
);
