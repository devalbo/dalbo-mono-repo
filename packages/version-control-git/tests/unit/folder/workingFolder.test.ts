import { filePathSchema } from "dalbo-facts";
import { type ChangedAsked, EVERYWHERE } from "dalbo-version-control";
import { gitWorkingFolder } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";
import { commandsOf, ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** The folder worked in, by git: each question's words, and what's made of each answer. */

const HERE = filePathSchema.parse("/r/packages");
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const PLACE = filePathSchema.parse("odd/[id].ts");
type Script = Parameters<typeof scripted>[0];
const folderBy = (script: Script) => gitWorkingFolder(scripted(script).runner);

describe("the top of the folder worked in", () => {
  const ASKED = "rev-parse --show-toplevel";

  it("is given", async () => {
    // Act
    const top = await valueOf(folderBy({ [ASKED]: printed("/r\n") }).top(HERE));

    // Assert
    expect(top).toBe("/r");
  });

  it.each([
    "fatal: not a git repository (or any of the parent directories): .git\n",
    "fatal: this operation must be run in a work tree\n",
  ])("is null in no checkout: %s", async (words) => {
    // Act
    const top = await valueOf(folderBy({ [ASKED]: ended(128, words) }).top(HERE));

    // Assert
    expect(top).toBeNull();
  });

  it("fails for any other failure, never taken for being in none", async () => {
    // Act
    const asked = folderBy({ [ASKED]: ended(128, "fatal: detected dubious ownership\n") }).top(
      HERE,
    );

    // Assert
    await expect(failureOf(asked)).resolves.toContain(
      `git ${ASKED} failed (exit 128): fatal: detected dubious ownership`,
    );
  });
});

describe("where the folder worked in is", () => {
  const BRANCH = "branch --show-current";

  it("is on none in a folder that's in no checkout", async () => {
    // Act
    const on = folderBy({ [BRANCH]: ended(128, "fatal: not a git repository (or any)") });

    // Assert
    await expect(valueOf(on.onBranch(HERE))).resolves.toBeNull();
  });

  it("fails where git can't say its branch", async () => {
    // Act
    const on = folderBy({ [BRANCH]: ended(128, "fatal: detected dubious ownership") });

    // Assert
    await expect(failureOf(on.onBranch(HERE))).resolves.toContain(
      "fatal: detected dubious ownership",
    );
  });

  it("is at the commit that's checked out", async () => {
    // Act
    const at = await valueOf(folderBy({ "rev-parse HEAD": printed(`${HEAD}\n`) }).at(HERE));

    // Assert
    expect(at).toBe(HEAD);
  });

  it.each([
    ["a branch by its name", "main\n", { is: "named", branch: "main" }],
    ["one whose name isn't one of ours, in words", "a b\n", { is: "in-words", words: "a b" }],
    ["none", "\n", null],
  ])("is on %s", async (_what, said, on) => {
    // Act
    const found = await valueOf(folderBy({ [BRANCH]: printed(said) }).onBranch(HERE));

    // Assert
    expect(found).toStrictEqual(on);
  });
});

describe("the files in the folder worked in", () => {
  it("are each kept or new, once, one in conflict too", async () => {
    // Arrange
    const asked = "ls-files -z --cached --others --exclude-standard";

    // Act
    const files = await valueOf(
      folderBy({ [asked]: printed("a.ts\0a.ts\0a.ts\0é\nb.md\0") }).files(HERE),
    );

    // Assert
    expect(files).toStrictEqual(["a.ts", "é\nb.md"]);
  });

  it.each([
    ["is", `${PLACE}\0`, true],
    ["isn't, where git says nothing", "", false],
    ["isn't, for a folder that has some", `${PLACE}/a.ts\0`, false],
  ])("say that a path %s kept, asked for as it's written, from the top", async (_is, said, is) => {
    // Arrange
    const asked = `ls-files -z --cached --full-name -- :(top,literal)${PLACE}`;

    // Act
    const keeps = await valueOf(folderBy({ [asked]: printed(said) }).keeps(HERE, PLACE));

    // Assert
    expect(keeps).toBe(is);
  });
});

describe("the files that aren't as committed", () => {
  const STATUS =
    "--no-optional-locks status --porcelain=v1 -z --untracked-files=all --no-renames --ignore-submodules=none";

  it("are each named from the top, both names of one that moved, a space first in a name as it is", async () => {
    // Arrange
    const said = " M a.ts\0A  new name.ts\0D  old.ts\0??  spaced\0";
    const folder = folderBy({ [`${STATUS} -- :(top)`]: printed(said) });

    // Act
    const files = await valueOf(folder.changed(HERE, EVERYWHERE));

    // Assert
    expect(files).toStrictEqual(["a.ts", "new name.ts", "old.ts", " spaced"]);
  });

  it.each<readonly [Partial<ChangedAsked>, ReturnType<typeof String.raw>]>([
    [{ within: [PLACE] }, `-- :(top,literal)${PLACE}`],
    [{ but: [PLACE] }, `-- :(top) :(top,literal,exclude)${PLACE}`],
    [{ ignoredToo: true }, "--ignored -- :(top)"],
  ])("are asked for within some, but some, and with the ignored: %o", async (asked, words) => {
    // Arrange
    const git = scripted({ [`${STATUS} ${words}`]: printed("") });

    // Act
    const files = await valueOf(
      gitWorkingFolder(git.runner).changed(HERE, { ...EVERYWHERE, ...asked }),
    );

    // Assert
    expect(files).toStrictEqual([]);
    expect(commandsOf(git)).toHaveLength(1);
  });

  it("fail where git failed, never none", async () => {
    // Act
    const asked = folderBy({ [`${STATUS} -- :(top)`]: ended(128, "fatal: broken") }).changed(
      HERE,
      EVERYWHERE,
    );

    // Assert
    await expect(failureOf(asked)).resolves.toContain("fatal: broken");
  });
});

const stoppedBy = (ref: ReturnType<typeof String.raw>) => `rev-parse --verify --quiet ${ref}`;

describe("whether something in the folder isn't settled", () => {
  const NONE = {
    [stoppedBy("MERGE_HEAD")]: ended(1, ""),
    [stoppedBy("CHERRY_PICK_HEAD")]: ended(1, ""),
    [stoppedBy("REVERT_HEAD")]: ended(1, ""),
  };

  it.each(["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD"])("is so with %s", async (ref) => {
    // Act
    const unsettled = await valueOf(
      folderBy({ ...NONE, [stoppedBy(ref)]: printed(`${HEAD}\n`) }).unsettled(HERE),
    );

    // Assert
    expect(unsettled).toBe(true);
  });

  it("isn't with none of them", async () => {
    // Act
    const unsettled = await valueOf(folderBy(NONE).unsettled(HERE));

    // Assert
    expect(unsettled).toBe(false);
  });
});
