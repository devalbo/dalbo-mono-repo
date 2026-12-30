import {
  branchNameSchema,
  type FilePath,
  filePathSchema,
  fileTextSchema,
  purposeSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { ErrorCode } from "#src/commands/result.ts";
import type { Word } from "#tests/helpers/git/startGit/repo.ts";
import type { ProcessOutput } from "#src/adapters/ports.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import {
  allOf,
  BRANCH,
  byIn,
  checkedOut,
  FOLDER,
  MARK,
  PART,
  PLAN_PATH,
  purposeIn,
  refusal,
  START,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { asked, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { planTitleSchema } from "#src/commands/planning/planLines.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { startSlice } from "#src/commands/sliceStart.ts";

const TITLE = planTitleSchema.parse("Plan the start of things");
const TOP = path("/repo");
const more = new Map([[path("more.md"), fileTextSchema.parse("more")]]);
const inFolder = (name: Word): FilePath => filePathSchema.parse(`${FOLDER}/${name}`);

const markedAs = (at: World, mark: Word) => checkedOut(at, FOLDER, "--lock", "--reason", mark);
const marked = (at: World) => markedAs(at, MARK);
/** The plan's file as this start would commit it. */
const planOf = async () => {
  const whole = await world({});
  await byIn(whole, START, {});
  const text = whole.files.get(inFolder(PLAN_PATH));
  return new Map([[PLAN_PATH, fileTextSchema.parse(text)]]);
};
/** Each thing of another's, the refusal it gets, and how it's put there. */
const MAIN = branchNameSchema.parse("main");
const ANOTHERS: readonly (readonly [
  Word,
  ErrorCode,
  (at: World) => Promise<ProcessOutput | void> | void,
])[] = [
  ["a clean folder with no mark", "FOLDER_TAKEN", (at) => checkedOut(at, FOLDER)],
  ["another start's folder", "FOLDER_TAKEN", (at) => markedAs(at, "dalbo slice start slice-002")],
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
      const tree = at.git.checkouts.get(FOLDER);
      const head = at.git.grow(branchNameSchema.parse("off"), new Map());
      if (tree !== undefined) at.git.checkouts.set(FOLDER, { ...tree, head });
    },
  ],
  [
    "its folder, put on another branch since",
    "FOLDER_TAKEN",
    async (at) => {
      await marked(at);
      const tree = at.git.checkouts.get(FOLDER);
      if (tree !== undefined) at.git.checkouts.set(FOLDER, { ...tree, branch: MAIN });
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
    "a file on main where its plan goes",
    "PLAN_EXISTS",
    (at) => void at.git.grow(MAIN, new Map([[PLAN_PATH, fileTextSchema.parse("another")]])),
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
    "its branch, its plan's commit changing another file",
    "BRANCH_EXISTS",
    async (at) => {
      const changed = fileTextSchema.parse("{}");
      const plan = await planOf();
      at.git.grow(BRANCH, new Map([...plan, [path("package.json"), changed]]));
    },
  ],
  [
    "its branch, its plan's commit adding another file",
    "BRANCH_EXISTS",
    async (at) => {
      const plan = await planOf();
      at.git.grow(BRANCH, new Map([...plan, ...more]));
    },
  ],
  [
    "its branch, its plan put right by a second commit",
    "BRANCH_EXISTS",
    async (at) => {
      at.git.grow(BRANCH, new Map([[PLAN_PATH, fileTextSchema.parse("earlier")]]));
      const plan = await planOf();
      at.git.grow(BRANCH, plan);
    },
  ],
  [
    "its branch, with an earlier plan",
    "BRANCH_EXISTS",
    (at) => void at.git.grow(BRANCH, new Map([[PLAN_PATH, fileTextSchema.parse("earlier")]])),
  ],
];

/** The main checkout put on this start's own branch. */
const mainOnItsBranch = ({ git }: World) => {
  const main = git.checkouts.get(TOP);
  if (main === undefined) throw new Error("the world has its main checkout");
  git.branches.set(BRANCH, main.head);
  git.checkouts.set(TOP, { ...main, branch: BRANCH });
};

describe("a start by --in, with something of another's in its way", () => {
  it.each(ANOTHERS)("refuses %s, as %s, and changes nothing", async (_what, code, before) => {
    // Arrange
    const at = await world({});
    await before(at);
    const was = allOf(at);

    // Act
    const result = await byIn(at, START, {});

    // Assert
    expect(refusal(result)?.code).toBe(code);
    expect(allOf(at)).toStrictEqual(was);
  });

  it("never takes the main checkout, on this start's own branch too", async () => {
    // Arrange
    const clean = await world({});
    const own = await world({});
    mainOnItsBranch(own);

    // Act
    const by = await byIn(clean, START, { folder: TOP });
    const mine = await byIn(own, START, { folder: TOP });
    const results = [by, mine];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toStrictEqual([
      "FOLDER_TAKEN",
      "FOLDER_TAKEN",
    ]);
  });
});

describe("a start by --in, not as an earlier try was", () => {
  it("names the folder its own branch is checked out in, given another the second time", async () => {
    // Arrange
    const at = await world({});
    at.git.failAt("git", "add");
    await byIn(at, START, {});

    // Act
    const result = await byIn(at, START, { folder: path("/w/other") });

    // Assert
    expect(refusal(result)?.code).toBe("BRANCH_EXISTS");
    expect(refusal(result)?.message).toContain(FOLDER);
  });

  it("refuses a plan mended between the two, its file written or committed", async () => {
    // Arrange
    const written = await world({});
    const committed = await world({});
    written.git.failAt("git", "switch");
    committed.git.failAt("git", "worktree", "unlock");
    for (const at of [written, committed]) {
      await byIn(at, START, {});
      at.files.set(
        path("/drafts/new.md"),
        `${String(at.files.get(path("/drafts/new.md")))}\nmended\n`,
      );
    }

    // Act
    const by = await byIn(written, START, {});
    const second = await byIn(committed, START, {});
    const results = [by, second];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toStrictEqual([
      "PLAN_EXISTS",
      "BRANCH_EXISTS",
    ]);
  });
});

describe("a start by --in, refused as one by hand is", () => {
  it("is refused where it was started another way, by the same code", async () => {
    // Arrange
    const at = await world({ files: { "/repo/plans/new.md": "" } });
    await startSlice(at.ctx, IN_REPO, WRITE, START);

    // Act
    const result = await byIn(at, { ...START, planFrom: null, title: TITLE }, {});

    // Assert
    expect(refusal(result)?.code).toBe("SLICE_STARTED");
  });

  it("is refused for a slice that isn't there, a plan that can't be read, and a branch that isn't", async () => {
    // Arrange
    const at = await world({});
    const onto = branchNameSchema.parse("gone");
    await defineSlice(at.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001") }));
    const part = id("slice-001a");

    // Act
    const by = await byIn(at, { ...START, slice: id("slice-009") }, {});
    const none = await byIn(at, { ...START, planFrom: path("/drafts/none.md"), title: null }, {});
    const inPart = await byIn(at, { ...START, slice: part }, {});
    const ontoPart = await byIn(at, { ...START, slice: part, onto }, {});
    const results = [by, none, inPart, ontoPart];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toStrictEqual([
      "SLICE_NOT_FOUND",
      "PLAN_INVALID",
      "ONTO_INVALID",
      "BRANCH_NOT_FOUND",
    ]);
  });
});

describe("a part's start by --in", () => {
  it("is refused for a part whose parent isn't started, and one with work on its branch", async () => {
    // Arrange
    const early = await world({});
    const worked = await world({});
    const purpose = purposeSchema.parse("verification");
    for (const at of [early, worked]) {
      await defineSlice(at.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001"), purpose }));
    }
    await byIn(worked, START, {});
    worked.git.grow(branchNameSchema.parse(PART), more);

    // Act
    const first = await purposeIn(early, PART, FOLDER, WRITE);
    const next = await purposeIn(worked, PART, path("/w/part"), WRITE);
    const results = [first, next];

    // Assert
    expect(results.map((each) => refusal(each)?.code)).toStrictEqual([
      "ONTO_INVALID",
      "BRANCH_EXISTS",
    ]);
  });
});
