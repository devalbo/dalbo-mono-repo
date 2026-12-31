import { branchNameSchema, commitSchema, type FilePath } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { landedBy } from "#src/workspace/shipped/landed.ts";
import { OWN_FOLDERS } from "#src/workspace/shipped/ownFolders.ts";
import { versionsOver } from "#tests/helpers/fakeCode.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import type { ContextVersions } from "#src/adapters/ports.ts";

type WorkingFolder = ContextVersions["workingFolder"];
type History = ContextVersions["history"];

/** Whether dalbo's own checkout is released (slice-003a2c, Design 4; V35), by what version control answers. */

const TOP = path("/r");
const DALBO = path("/r/packages/dalbo");
const HEAD = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const MANIFESTS = OWN_FOLDERS.map((folder) => `${folder}/package.json`);

/** What's answered, where it isn't a checkout that's released. */
interface Answers {
  readonly top?: WorkingFolder["top"];
  readonly kept?: readonly ReturnType<typeof String.raw>[];
  readonly changed?: readonly FilePath[];
  readonly at?: WorkingFolder["at"];
  readonly beenAt?: History["beenAt"];
}
const RELEASED = {
  top: () => Promise.resolve(TOP),
  kept: MANIFESTS,
  changed: [],
  at: () => Promise.resolve(HEAD),
  beenAt: () => Promise.resolve(true),
};
const answering = (answers: Answers) => {
  const { top, kept, changed, at, beenAt } = { ...RELEASED, ...answers };
  const { workingFolder, history } = versionsOver({}, []);
  const asks = {
    workingFolder: {
      ...workingFolder,
      top,
      at: vi.fn<WorkingFolder["at"]>(at),
      keeps: vi.fn<WorkingFolder["keeps"]>((_cwd, file) =>
        Promise.resolve(kept.some((each) => each === file)),
      ),
      changed: vi.fn<WorkingFolder["changed"]>(() => Promise.resolve(changed)),
    },
    history: {
      ...history,
      beenAt: vi.fn<History["beenAt"]>(beenAt),
    },
  };
  return { asks, landed: landedBy(asks, { realPath: (file) => Promise.resolve(file) }) };
};

describe("a dalbo that's released", () => {
  it("has its commit on main's own line, and nothing changed in any of its folders", async () => {
    // Arrange
    const { asks, landed } = answering({});

    // Act
    const said = await landed(DALBO);

    // Assert
    expect(said).toStrictEqual({ is: "landed" });
    expect(asks.history.beenAt).toHaveBeenCalledExactlyOnceWith(
      TOP,
      branchNameSchema.parse("main"),
      HEAD,
    );
    // From the repo's top: from packages/dalbo, a path not there would say nothing and pass.
    expect(asks.workingFolder.changed).toHaveBeenCalledExactlyOnceWith(TOP, {
      within: OWN_FOLDERS,
      but: [],
      ignoredToo: false,
    });
  });

  it("is told by its folder as it really is, where it's come to by a link", async () => {
    // Arrange
    const { asks } = answering({});
    const landed = landedBy(asks, { realPath: () => Promise.resolve(DALBO) });

    // Act
    const said = await landed(path("/elsewhere/dalbo"));

    // Assert
    expect(said).toStrictEqual({ is: "landed" });
  });

  it("is told as well where dalbo is the whole of its repo", async () => {
    // Arrange
    const { landed } = answering({ kept: [...MANIFESTS, "package.json"] });

    // Act
    const said = await landed(TOP);

    // Assert
    expect(said).toStrictEqual({ is: "landed" });
  });
});

describe("a dalbo that's installed", () => {
  it.each<readonly [ReturnType<typeof String.raw>, Answers]>([
    ["it's in no checkout", { top: () => Promise.resolve(null) }],
    ["its package.json isn't kept in the one it's in", { kept: [] }],
  ])("is in no checkout of its own where %s, and no more is asked", async (_why, answers) => {
    // Arrange
    const { asks, landed } = answering(answers);

    // Act
    const said = await landed(DALBO);

    // Assert
    expect(said).toStrictEqual({ is: "not-a-checkout" });
    expect(asks.workingFolder.at).not.toHaveBeenCalled();
  });
});

describe("a dalbo that isn't released", () => {
  it("is off main's own line, or where there's no main", async () => {
    // Arrange
    const { landed } = answering({ beenAt: () => Promise.resolve(false) });

    // Act
    const said = await landed(DALBO);

    // Assert
    expect(said).toStrictEqual({ is: "not-landed", why: "commit" });
  });

  it("is a throw where it couldn't be asked, never released", async () => {
    // Arrange
    const { landed } = answering({ at: () => Promise.reject(new Error("broken")) });

    // Act
    const asked = landed(DALBO);

    // Assert
    await expect(asked).rejects.toThrow("broken");
  });
});

describe("a dalbo with changes in one of its own folders (slice-031b, case 11)", () => {
  it.each(OWN_FOLDERS)("isn't released, by a file changed in %s", async (folder) => {
    // Arrange
    const { landed } = answering({ changed: [path(`${folder}/src/a.ts`)] });

    // Act
    const said = await landed(DALBO);

    // Assert
    expect(said).toStrictEqual({ is: "not-landed", why: "changes", folder });
  });

  it.each(OWN_FOLDERS)("isn't released where no package.json is kept in %s", async (folder) => {
    // Arrange
    const others = MANIFESTS.filter((manifest) => manifest !== `${folder}/package.json`);
    const { landed } = answering({ kept: [...others, "package.json"] });

    // Act
    const said = await landed(TOP);

    // Assert
    expect(said).toStrictEqual({ is: "not-landed", why: "changes", folder });
  });

  it("names the first, where more than one has changes", async () => {
    // Arrange
    const { landed } = answering({
      changed: OWN_FOLDERS.toReversed().map((folder) => path(`${folder}/a.ts`)),
    });

    // Act
    const said = await landed(DALBO);

    // Assert
    expect(said).toStrictEqual({ is: "not-landed", why: "changes", folder: OWN_FOLDERS[0] });
  });
});
