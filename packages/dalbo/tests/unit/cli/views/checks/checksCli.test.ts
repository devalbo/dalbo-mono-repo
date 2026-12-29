import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { checkOf, computerWith, placeAt, seenWith, suiteWith } from "./checksMade.ts";

/** `dalbo view checks` (slice-046f1): which checks are named, what's refused, and what a script is told. */

const RECORD = filePathSchema.parse("/home/me/.dalbo/machine/shared.sqlite");
const ONE = checkOf({ suites: [suiteWith(4)] });
const OTHER = checkOf({ ...placeAt("/repos/two", "slice-002-two"), suites: [suiteWith(9)] });
const BOTH = seenWith({
  there: [ONE, OTHER],
  everIn: [ONE, OTHER, placeAt("/repos/old", "slice-003-old")],
});

describe("what's typed", () => {
  it("is a slice, and only its checks are listed, the computer's workers all counted", async () => {
    // Arrange
    const { fake } = computerWith(BOTH);

    // Act
    const { code, printed } = await cli(fake, "view", "checks", "slice-001");

    // Assert
    expect(code).toBe(0);
    expect(printed.join("\n")).toMatch(/^check .*slice-001/mu);
    expect(printed.join("\n")).not.toContain("slice-002");
    expect(printed.join("\n")).toContain("13 of 13 workers in use");
  });

  it("may be the folder of a check that's listed by its slice", async () => {
    // Arrange
    const { fake } = computerWith(BOTH);

    // Act
    const { code } = await cli(fake, "view", "checks", "--exit-code", "two");

    // Assert
    expect(code).toBe(1);
  });

  it("is said by its name where it was run, and isn't running now", async () => {
    // Arrange
    const { fake } = computerWith(BOTH);

    // Act
    const { code, printed } = await cli(fake, "view", "checks", "--exit-code", "slice-003", "old");

    // Assert
    expect({ code, printed }).toStrictEqual({
      code: 0,
      printed: ["no check of slice-003 or old is running"],
    });
  });
});

describe("a name nothing was ever run by", () => {
  it("is refused where any of them has never been run", async () => {
    // Arrange
    const { fake } = computerWith(BOTH);

    // Act
    const { code, printed } = await cli(fake, "view", "checks", "slice-001", "slice-009");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain("CHECK_NOT_KNOWN: no check of slice-009 has been run");
  });

  it("is refused on a computer with no record", async () => {
    // Arrange
    const { fake } = computerWith({ is: "no-record" });

    // Act
    const { code, printed } = await cli(fake, "view", "checks", "slice-001");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain("CHECK_NOT_KNOWN");
  });
});

describe("--exit-code", () => {
  it("is 1 with a check there, and 0 without it asked", async () => {
    // Arrange
    const { fake } = computerWith(BOTH);

    // Act
    const asked = await cli(fake, "view", "checks", "--exit-code");
    const plain = await cli(fake, "view", "checks");

    // Assert
    expect([asked.code, plain.code]).toStrictEqual([1, 0]);
  });

  it("is 0 where all that's open has gone", async () => {
    // Arrange
    const { fake } = computerWith(seenWith({ gone: [ONE] }));

    // Act
    const { code } = await cli(fake, "view", "checks", "--exit-code");

    // Assert
    expect(code).toBe(0);
  });
});

describe("what has gone", () => {
  it("is a check's one suite, where the check is there still", async () => {
    // Arrange
    const { fake } = computerWith(
      seenWith({ there: [OTHER], gone: [{ ...OTHER, suites: [suiteWith(2)] }] }),
    );

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(printed.join("\n")).toContain("1 suite has gone without a word, and 2 workers are");
    expect(printed.join("\n")).not.toContain("1 check has gone");
  });

  it("is a whole check, where another is there", async () => {
    // Arrange
    const { fake } = computerWith(seenWith({ there: [OTHER], gone: [ONE] }));

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(printed.join("\n")).toContain("1 check has gone without a word, and 4 workers are");
    expect(printed.join("\n")).toContain("9 of 13 workers in use");
  });
});

describe("what can't be seen", () => {
  it("is refused where a newer dalbo has closed the record", async () => {
    // Arrange
    const { fake } = computerWith({ is: "needs-newer", file: RECORD, needs: 2, knows: 1 });

    // Act
    const { code, printed } = await cli(fake, "view", "checks");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain(
      `CHECKS_NEED_NEWER: ${RECORD} needs a dalbo that knows format 2, and this one knows 1`,
    );
  });

  it("is refused with the file and why", async () => {
    // Arrange
    const { fake } = computerWith({ is: "unreadable", file: RECORD, why: shownWords("is a mess") });

    // Act
    const { code, printed } = await cli(fake, "view", "checks");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain(`CHECKS_UNREADABLE: ${RECORD}: is a mess`);
  });
});
