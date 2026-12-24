import { branchNameSchema, type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { plainError } from "#tests/helpers/plainError.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import {
  allOf,
  BRANCH,
  byIn,
  FOLDER,
  MARK,
  PART,
  PLAN_PATH,
  purposeIn,
  START,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { asked, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { planTitleSchema } from "#src/commands/planFile.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { purposeSchema } from "dalbo-facts";

const TITLE = planTitleSchema.parse("Plan the start of things");
const MAIN = branchNameSchema.parse("main");
const more = new Map([[path("more.md"), fileTextSchema.parse("more")]]);
const inFolder = (name: unknown): FilePath => filePathSchema.parse(`${FOLDER}/${String(name)}`);

/** A checkout of the repo at `folder`, made as somebody would. */
const checkedOut = (at: World, folder: FilePath, ...lock: readonly unknown[]) =>
  at.git.processes.run(
    toolSchema.parse("git"),
    ["worktree", "add", ...lock, "--detach", folder, "refs/heads/main"].map((word) =>
      toolArgSchema.parse(word),
    ),
    path("/repo"),
  );
const marked = (at: World, mark: unknown = MARK) =>
  checkedOut(at, FOLDER, "--lock", "--reason", mark);
const refusal = (result: Awaited<ReturnType<typeof byIn>>) =>
  result.success ? null : plainError(result.error);

/** Each thing of another's, the refusal it gets, and how it's put there. */
const ANOTHERS: readonly (readonly [unknown, unknown, (at: World) => Promise<void> | void])[] = [
  [
    "a clean folder with no mark",
    "FOLDER_TAKEN",
    async (at) => void (await checkedOut(at, FOLDER)),
  ],
  [
    "another start's folder",
    "FOLDER_TAKEN",
    async (at) => void (await marked(at, "dalbo slice start slice-002")),
  ],
  [
    "its folder, a file more in it",
    "FOLDER_TAKEN",
    async (at) => {
      await marked(at);
      at.files.set(inFolder("mine.md"), "mine");
    },
  ],
  [
    "its folder, at a commit off the line",
    "FOLDER_TAKEN",
    async (at) => {
      await marked(at);
      const [, tree] = at.git.checkouts;
      if (tree !== undefined) tree.head = at.git.grow(branchNameSchema.parse("off"), new Map());
    },
  ],
  ["a folder that's no worktree", "FOLDER_TAKEN", (at) => void at.files.set(inFolder("a.md"), "a")],
  [
    "another plan where its own goes",
    "PLAN_EXISTS",
    async (at) => {
      await marked(at);
      at.files.set(inFolder(PLAN_PATH), "another");
    },
  ],
  [
    "its branch, with work on it",
    "BRANCH_EXISTS",
    (at) => {
      at.git.grow(BRANCH, more);
      at.git.grow(BRANCH, new Map([[path("two.md"), fileTextSchema.parse("two")]]));
    },
  ],
  [
    "its branch, another's one commit on it",
    "BRANCH_EXISTS",
    (at) => void at.git.grow(BRANCH, more),
  ],
  [
    "its branch, a commit that changes a file",
    "BRANCH_EXISTS",
    (at) => void at.git.grow(BRANCH, new Map([[path("package.json"), fileTextSchema.parse("{}")]])),
  ],
  [
    "its branch, with an earlier plan",
    "BRANCH_EXISTS",
    (at) => void at.git.grow(BRANCH, new Map([[PLAN_PATH, fileTextSchema.parse("earlier")]])),
  ],
];

describe("a start by --in, with something of another's in its way", () => {
  it.each(ANOTHERS)("refuses %s, as %s, and changes nothing", async (_what, code, before) => {
    // Arrange
    const at = await world();
    await before(at);
    const was = allOf(at);

    // Act
    const result = await byIn(at);

    // Assert
    expect(refusal(result)?.code).toBe(code);
    expect(allOf(at)).toEqual(was);
  });

  it("never takes the main checkout, on this start's own branch too", async () => {
    // Arrange
    const [clean, own] = [await world(), await world()];
    const [head, [main]] = [own.git.branches.get(MAIN), own.git.checkouts];
    if (head !== undefined) own.git.branches.set(BRANCH, head);
    if (main !== undefined) main.branch = BRANCH;

    // Act
    const results = [
      await byIn(clean, START, path("/repo")),
      await byIn(own, START, path("/repo")),
    ];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toEqual(["FOLDER_TAKEN", "FOLDER_TAKEN"]);
  });

  it("names the folder its own branch is checked out in, given another the second time", async () => {
    // Arrange
    const at = await world();
    at.git.failAt("git", "add");
    await byIn(at);

    // Act
    const result = await byIn(at, START, path("/w/other"));

    // Assert
    expect(refusal(result)).toMatchObject({
      code: "BRANCH_EXISTS",
      message: expect.stringContaining(FOLDER),
    });
  });

  it("refuses a plan mended between the two, its file written or committed", async () => {
    // Arrange
    const [written, committed] = [await world(), await world()];
    written.git.failAt("git", "switch");
    committed.git.failAt("git", "worktree", "unlock");
    for (const at of [written, committed]) {
      await byIn(at);
      at.files.set(
        path("/drafts/new.md"),
        `${String(at.files.get(path("/drafts/new.md")))}\nmended\n`,
      );
    }

    // Act
    const results = [await byIn(written), await byIn(committed)];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toEqual(["PLAN_EXISTS", "BRANCH_EXISTS"]);
  });
});

describe("a start by --in, its folder gone from the disk", () => {
  it.each([
    [
      "its own mark",
      MARK,
      ["git worktree unlock /w/dalbo-044", "git worktree remove /w/dalbo-044"],
    ],
    ["another's lock", "a disk that's away", ["locked: a disk that's away"]],
    ["no lock", null, ["git worktree remove /w/dalbo-044"]],
  ])("says what clears it, git having it with %s", async (_with, mark, said) => {
    // Arrange
    const at = await world();
    await (mark === null ? checkedOut(at, FOLDER) : marked(at, mark));
    for (const file of at.files.keys()) if (file.startsWith(`${FOLDER}/`)) at.files.delete(file);

    // Act
    const refused = refusal(await byIn(at));

    // Assert
    expect(refused?.code).toBe("FOLDER_TAKEN");
    for (const words of said) expect(refused?.message).toContain(words);
  });
});

describe("a start by --in, refused as one by hand is", () => {
  it("is refused where it was started another way, by the same code", async () => {
    // Arrange
    const at = await world({ files: { "/repo/plans/new.md": "" } });
    await startSlice(at.ctx, IN_REPO, WRITE, START);

    // Act
    const result = await byIn(at, { ...START, planFrom: null, title: TITLE });

    // Assert
    expect(refusal(result)?.code).toBe("SLICE_STARTED");
  });

  it("is refused for a slice that isn't there, a plan that can't be read, and a branch that isn't", async () => {
    // Arrange
    const at = await world();
    const onto = branchNameSchema.parse("gone");
    await defineSlice(at.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    const part = id("slice-001a");

    // Act
    const results = [
      await byIn(at, { ...START, slice: id("slice-009") }),
      await byIn(at, { ...START, planFrom: path("/drafts/none.md"), title: null }),
      await byIn(at, { ...START, slice: part }),
      await byIn(at, { ...START, slice: part, onto }),
    ];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toEqual([
      "SLICE_NOT_FOUND",
      "PLAN_INVALID",
      "ONTO_INVALID",
      "BRANCH_NOT_FOUND",
    ]);
  });

  it("is refused for a part whose parent isn't started, and one with work on its branch", async () => {
    // Arrange
    const [early, worked] = [await world(), await world()];
    const purpose = purposeSchema.parse("verification");
    for (const at of [early, worked]) {
      await defineSlice(at.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001"), purpose }));
    }
    await byIn(worked);
    worked.git.grow(branchNameSchema.parse(PART), more);

    // Act
    const results = [await purposeIn(early, PART), await purposeIn(worked, PART, path("/w/part"))];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toEqual(["ONTO_INVALID", "BRANCH_EXISTS"]);
  });
});
