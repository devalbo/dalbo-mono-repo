import { shownWords } from "dalbo-brands";
import { branchNameSchema, filePathSchema, storeFolderSchema } from "dalbo-facts";
import { checksOnDisk } from "dalbo-shared-dalbo-folder/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import type { ContextVersions } from "#src/adapters/ports.ts";
import { checksLook } from "#src/adapters/node/kept/checksLook.ts";

/** This computer's checks as dalbo is told them (slice-046f1), from a real record under a home of the test's own. */

const REPO = filePathSchema.parse("/repos/one");
const ONE = branchNameSchema.parse("slice-001-one");
type OnBranch = ContextVersions["workingFolder"]["onBranch"];
const failing: OnBranch = () => Promise.reject(new Error("no such folder"));
const { look } = checksLook({ onBranch: failing }, { testStoreDir: null });

/** A home that's this process's own till the test ends, with whatever holds its locks. */
const homeHere = () => {
  const home = tempFolder("checks-look-");
  vi.stubEnv("HOME", home);
  const checks = checksOnDisk(home);
  onTestFinished(() => {
    checks.killsAll();
    vi.unstubAllEnvs();
  });
  return checks;
};
const AT = "2026-12-24T09:48:00.000Z";

describe("a look at this computer's checks", () => {
  it("has a check with whose, what for, where and each suite", async () => {
    // Arrange
    const checks = homeHere();
    const given = { who: "cl-vk7", purpose: "its hand-off", branch: "slice-001-one", since: AT };
    const run = checks.startsRun({ ...given, command: "check", folder: REPO });
    checks.startsSuite(run, { package: "dalbo", tests: "unit", had: 3, askedAt: AT });

    // Act
    const looked = await look();

    // Assert
    const place = { folder: REPO, branch: "slice-001-one" };
    expect(looked).toMatchObject({
      is: "seen",
      gone: [],
      everIn: [place],
      there: [
        {
          ...place,
          command: "check",
          whose: "cl-vk7",
          runFor: "its hand-off",
          since: AT,
          suites: [{ name: "dalbo:unit", workers: 3, askedAt: AT }],
        },
      ],
    });
  });

  it("names a suite started by itself, and says what nobody said as null", async () => {
    // Arrange
    const checks = homeHere();
    checks.startsAlone(
      { who: null, command: "vitest", folder: REPO },
      { package: "dalbo", tests: "stress", had: 1 },
    );

    // Act
    const looked = await look();

    // Assert
    expect(looked).toMatchObject({
      there: [{ command: "vitest dalbo:stress", whose: null, runFor: null, branch: null }],
    });
  });
});

describe("a check that has gone", () => {
  it("has what's gone apart from what's there", async () => {
    // Arrange
    const checks = homeHere();
    checks.startsRun({ command: "check" });
    checks.killsAll();

    // Act, Assert
    await expect(look()).resolves.toMatchObject({ there: [], gone: [{ command: "check" }] });
  });
});

describe("a computer whose checks can't be told", () => {
  it("has no record where no suite has run", async () => {
    // Arrange
    homeHere();

    // Act, Assert
    await expect(look()).resolves.toStrictEqual({ is: "no-record" });
  });

  it("needs a newer dalbo where one has closed it", async () => {
    // Arrange
    const checks = homeHere();
    checks.startsRun({});
    checks.closesToOlder();

    // Act, Assert
    await expect(look()).resolves.toMatchObject({ is: "needs-newer", needs: 2, knows: 1 });
  });

  it("is unreadable where a row is", async () => {
    // Arrange
    const checks = homeHere();
    checks.startsSuite(checks.startsRun({}), {});
    checks.spoilsSuites();

    // Act, Assert
    await expect(look()).resolves.toMatchObject({ is: "unreadable" });
  });
});

describe("the branch a folder is on", () => {
  it.each<readonly [ReturnType<typeof String.raw>, OnBranch, ReturnType<typeof String.raw> | null]>(
    [
      ["its name", () => Promise.resolve({ is: "named", branch: ONE }), ONE],
      [
        "its words, for a name that isn't one of ours",
        () => Promise.resolve({ is: "in-words", words: shownWords("feat/x#1") }),
        "feat/x#1",
      ],
      ["none, on no branch", () => Promise.resolve(null), null],
      ["none, where it couldn't be asked", failing, null],
    ],
  )("is %s", async (_, onBranch, branch) => {
    // Arrange
    const { branchNow } = checksLook({ onBranch }, { testStoreDir: null });

    // Act, Assert
    await expect(branchNow(REPO)).resolves.toBe(branch);
  });

  it("is never asked for in a test's own store", async () => {
    // Arrange
    const testStoreDir = storeFolderSchema.parse("/t/store");
    const onBranch = vi.fn<OnBranch>(failing);
    const { branchNow } = checksLook({ onBranch }, { testStoreDir });

    // Act
    const branch = await branchNow(REPO);

    // Assert
    expect(branch).toBeNull();
    expect(onBranch).not.toHaveBeenCalled();
  });
});
