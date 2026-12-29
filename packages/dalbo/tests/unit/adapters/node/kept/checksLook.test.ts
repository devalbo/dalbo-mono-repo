import { shownWords } from "dalbo-brands";
import { exitCodeSchema, filePathSchema, storeFolderSchema } from "dalbo-facts";
import { checksOnDisk } from "dalbo-shared-dalbo-folder/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import type { z } from "zod";
import { checksLook } from "#src/adapters/node/kept/checksLook.ts";
import { type Processes, toolOutputSchema } from "#src/adapters/ports.ts";

/** This computer's checks as dalbo is told them (slice-046f1), from a real record under a home of the test's own. */

const REPO = filePathSchema.parse("/repos/one");
const nothingRun: Pick<Processes, "run"> = { run: () => Promise.reject(new Error("no git")) };
const answering = (
  code: z.input<typeof exitCodeSchema>,
  stdout: z.input<typeof toolOutputSchema>,
): Pick<Processes, "run"> => ({
  run: () =>
    Promise.resolve({
      code: exitCodeSchema.parse(code),
      stdout: toolOutputSchema.parse(stdout),
      stderr: toolOutputSchema.parse(""),
    }),
});
const { look } = checksLook(nothingRun, { testStoreDir: null });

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
  it.each([
    ["what git says", answering(0, "slice-001-one\n"), "slice-001-one"],
    ["none, on no branch", answering(0, "\n"), null],
    ["none, where it's no repo", answering(128, ""), null],
    ["none, where the folder isn't there", nothingRun, null],
  ])("is %s", async (_, processes, branch) => {
    // Arrange
    const { branchNow } = checksLook(processes, { testStoreDir: null });

    // Act, Assert
    await expect(branchNow(REPO)).resolves.toBe(branch);
  });

  it("is never asked of git in a test's own store", async () => {
    // Arrange
    const testStoreDir = storeFolderSchema.parse("/t/store");
    const { branchNow } = checksLook(answering(0, shownWords("main")), { testStoreDir });

    // Act, Assert
    await expect(branchNow(REPO)).resolves.toBeNull();
  });
});
