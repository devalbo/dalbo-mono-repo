import {
  agentSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  BUILT_FOR_FILE,
  buildNameSchema,
  IN_USE_FILE,
} from "#src/workspace/shipped/builtHere.contract.ts";
import {
  binOf,
  hereOf,
  inUseIn,
  type Look,
  mainCheckoutOf,
  whichDalbo,
  within,
} from "#src/workspace/shipped/launcher/here.ts";

/** Which dalbo is run, and what it's picked by (slice-045d, Design 4). Every `.git` here is made by hand. */

const [MAIN, TREE] = [filePathSchema.parse("/code/main"), filePathSchema.parse("/code/tree")];
const OPS = agentSchema.parse("cl-ops1");
const BUILD = buildNameSchema.parse("4e351943c0e1-20261227T140501123Z");
const DIST = "/code/main/packages/dalbo/dist";
const GIT = "/code/main/.git/worktrees/tree";

/** A file by its path, and what it says; a folder says nothing. */
type Entry = readonly [FilePath, FileText | null];
const file = (path: FilePath, text: FileText): Entry => [path, text];
const folder = (path: FilePath): Entry => [path, null];
const at = (path: Parameters<typeof filePathSchema.safeParse>[0]) => filePathSchema.parse(path);
const says = (text: Parameters<typeof fileTextSchema.safeParse>[0]) => fileTextSchema.parse(text);

const looking = (...entries: readonly Entry[]): Look => {
  const there = new Map(entries);
  return {
    isFolder: (path) => there.get(path) === null,
    textOf: (path) => there.get(path) ?? null,
  };
};

const MAIN_GIT = folder(at("/code/main/.git"));
/** A worktree as git makes one: its `.git` a file, and the folder of git's that it names. */
const WORKTREE = [
  MAIN_GIT,
  file(at("/code/tree/.git"), says(`gitdir: ${GIT}\n`)),
  file(at(`${GIT}/commondir`), says("../..\n")),
];
const USED = [
  file(at(`${DIST}/in-use.json`), says(JSON.stringify({ builds: [BUILD], left: [] }))),
  folder(at(`${DIST}/${BUILD}`)),
];
const ON = file(at(`${DIST}/built-for.json`), says('{"is":"these","agents":["cl-ops1"]}'));

/** Folders that lead to no main checkout. */
const LOST = {
  "no .git at all": [],
  "a .git that names no folder": [file(at("/code/tree/.git"), says("nothing"))],
  "git's folder gone": WORKTREE.slice(0, 2),
  "the main checkout gone": WORKTREE.slice(1),
  "a submodule's, which leads to no checkout": [
    file(at("/code/tree/.git"), says("gitdir: ../main/.git/modules/tree")),
    file(at("/code/main/.git/modules/tree/commondir"), says("..")),
    folder(at("/code/main/.git/modules")),
  ],
};

describe("mainCheckoutOf", () => {
  it("is the folder itself where its .git is a folder", () => {
    // Act, Assert
    expect(mainCheckoutOf(MAIN, looking(MAIN_GIT))).toBe(MAIN);
  });

  it("is where a worktree's git files lead", () => {
    // Act, Assert
    expect(mainCheckoutOf(TREE, looking(...WORKTREE))).toBe(MAIN);
  });

  it("reads a path that isn't whole from the folder of the file it's in", () => {
    // Arrange
    const files = looking(
      MAIN_GIT,
      file(at("/code/tree/.git"), says("gitdir: ../main/.git/worktrees/tree")),
      file(at(`${GIT}/commondir`), says("../..")),
    );

    // Act, Assert
    expect(mainCheckoutOf(TREE, files)).toBe(MAIN);
  });

  it.each(Object.entries(LOST))("is none for %s", (_what, files) => {
    // Act, Assert
    expect(mainCheckoutOf(TREE, looking(...files))).toBeNull();
  });
});

describe("inUseIn", () => {
  it.each([
    [JSON.stringify({ builds: ["4e351943c0e1-20261227T140501122Z", BUILD], left: [] }), BUILD],
    [JSON.stringify({ builds: ["../../elsewhere"], left: [] }), null],
    [JSON.stringify({ builds: [], left: [] }), null],
    [JSON.stringify({ builds: BUILD, left: [] }), null],
    [JSON.stringify({ builds: [BUILD] }), null],
    ["not JSON", null],
  ])("has the last of the list alone, of %s: %s", (text, name) => {
    // Act, Assert
    expect(inUseIn(says(text))).toBe(name);
  });

  it("has none with no file", () => {
    // Act, Assert
    expect(inUseIn(null)).toBeNull();
  });
});

/** What's run in `where` by `runner`, with these files. */
const ranIn = (where: FilePath, runner: typeof OPS | null, ...files: readonly Entry[]) =>
  whichDalbo(hereOf(where, runner, looking(...files)));

describe("whichDalbo", () => {
  it.each([MAIN, TREE])(
    "runs the main checkout's build for whoever it's on for, in %s",
    (where) => {
      // Act
      const which = ranIn(where, OPS, ...WORKTREE, ...USED, ON);

      // Assert
      expect(which).toStrictEqual({ run: "build", in: MAIN, name: BUILD });
      expect(binOf(which, "pollHook")).toBe(`${DIST}/${BUILD}/app/bin/pollHook.mjs`);
    },
  );

  it.each([MAIN, TREE])("runs the folder's own source for anyone else, in %s", (where) => {
    // Act
    const [other, unnamed, noFlag] = [
      ranIn(where, agentSchema.parse("cl-rv1"), ...WORKTREE, ...USED, ON),
      ranIn(where, null, ...WORKTREE, ...USED, ON),
      ranIn(where, OPS, ...WORKTREE, ...USED),
    ];

    // Assert
    expect([other, unnamed, noFlag]).toStrictEqual(
      Array.from({ length: 3 }, () => ({ run: "source", in: where })),
    );
    expect(binOf(other, "dalbo")).toBe(`${where}/packages/dalbo/bin/dalbo.ts`);
  });

  it("runs the main checkout's source, never the worktree's, where it's on and no build is there", () => {
    // Act
    const [none, gone] = [
      ranIn(TREE, OPS, ...WORKTREE, ON),
      ranIn(TREE, OPS, ...WORKTREE, ...USED.slice(0, 1), ON),
    ];

    // Assert
    expect([none, gone]).toStrictEqual([
      { run: "source", in: MAIN },
      { run: "source", in: MAIN },
    ]);
  });

  it("runs the folder's own source where no main checkout is found: there's no flag to read", () => {
    // Act, Assert
    expect(ranIn(TREE, OPS, ...USED, ON)).toStrictEqual({ run: "source", in: TREE });
  });
});

describe("the launcher's own names for the files it reads", () => {
  it("are the contract's", () => {
    // Act, Assert
    expect(within(MAIN, "packages/dalbo/dist/built-for.json")).toBe(`${DIST}/${BUILT_FOR_FILE}`);
    expect(within(MAIN, "packages/dalbo/dist/in-use.json")).toBe(`${DIST}/${IN_USE_FILE}`);
  });
});
