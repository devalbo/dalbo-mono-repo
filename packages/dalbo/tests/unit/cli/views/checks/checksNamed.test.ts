import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { checkOf, computerWith, placeAt, seenWith } from "./checksMade.ts";

/** What the SLICE column calls a check (slice-046f1, Design 4), and when git is asked. */

const nameIn = (printed: readonly string[]) =>
  printed.join("\n").split("\n")[1]?.split(/ {2,}/u)[2];

describe("a check's name", () => {
  it.each([
    ["its branch's slice", "/repos/one", "slice-033d2-leftovers", "slice-033d2"],
    ["a purpose branch's slice", "/repos/one", "slice-033d2.verification", "slice-033d2"],
    [
      "its folder, where the branch is no slice's",
      "/repos/candidate",
      "candidate/main/1",
      "candidate",
    ],
    ["its folder, where its number only begins as a slice's", "/repos/one", "slice-0334x_y", "one"],
    [
      "its worktree's folder, for a suite started in a package",
      "/repos/one/packages/dalbo",
      "main",
      "one",
    ],
  ])("is %s", async (_, folder, branch, name) => {
    // Arrange
    const { fake, asked } = computerWith(seenWith({ there: [checkOf(placeAt(folder, branch))] }));

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(nameIn(printed)).toBe(name);
    expect(asked).toStrictEqual([]);
  });
});

describe("a check nobody said the branch of", () => {
  it("is by the branch git says its folder is on, where nobody said one", async () => {
    // Arrange
    const alone = checkOf(placeAt("/repos/one/packages/dalbo"));
    const { fake, asked } = computerWith(
      seenWith({ there: [alone, alone] }),
      new Map([["/repos/one/packages/dalbo", "slice-004-four"]]),
    );

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(nameIn(printed)).toBe("slice-004");
    expect(asked).toStrictEqual(["/repos/one/packages/dalbo"]);
  });

  it("is its folder, where nobody said a branch and git knows none", async () => {
    // Arrange
    const { fake } = computerWith(seenWith({ there: [checkOf(placeAt("/repos/one"))] }));

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(nameIn(printed)).toBe("one");
  });
});

describe("a name typed", () => {
  it("is known by git's branch of a folder whose suite was started by itself", async () => {
    // Arrange
    const { fake } = computerWith(
      seenWith({ everIn: [placeAt("/repos/one")] }),
      new Map([["/repos/one", "slice-004-four"]]),
    );

    // Act
    const { code, printed } = await cli(fake, "view", "checks", "slice-004");

    // Assert
    expect({ code, printed }).toStrictEqual({
      code: 0,
      printed: ["no check of slice-004 is running"],
    });
  });

  it("asks git nothing where the record alone has it", async () => {
    // Arrange
    const { fake, asked } = computerWith(seenWith({ everIn: [placeAt("/repos/one")] }));

    // Act
    await cli(fake, "view", "checks", "one");

    // Assert
    expect(asked).toStrictEqual([]);
  });
});
