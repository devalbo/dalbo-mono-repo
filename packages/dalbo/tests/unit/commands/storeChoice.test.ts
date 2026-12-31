import { describe, expect, it } from "vitest";
import { succeeded } from "#src/commands/result.ts";
import { asMeOf, authorOf } from "#src/commands/storeChoice.ts";
import { agentSchema } from "dalbo-facts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { plainResult } from "#tests/helpers/plainError.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const inWorkspace = (options: FakeOptions) =>
  fakeContext({ files: workspaceFiles("dalbo-mono-repo"), ...options });

describe("the author (slice-002a2, Design 2)", () => {
  it("is --author, over DALBO_AUTHOR, or DALBO_AUTHOR alone", () => {
    // Arrange
    const shell = inWorkspace({ author: "cl-vk7" });

    // Act, Assert
    expect(authorOf(shell.ctx, ME)).toStrictEqual(succeeded(ME));
    expect(authorOf(shell.ctx, null)).toStrictEqual(succeeded("cl-vk7"));
  });

  it("is refused with neither, saying how to set it for the shell", () => {
    // Act, Assert
    expect(plainResult(authorOf(inWorkspace({}).ctx, null))).toStrictEqual({
      success: false,
      error: {
        code: "AUTHOR_REQUIRED",
        message:
          "no author: neither --author nor DALBO_AUTHOR names one\nset DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>",
      },
    });
  });
});

describe("the author, as DALBO_AUTHOR gives it (slice-002a2, Design 2)", () => {
  it("refuses a DALBO_AUTHOR that isn't an agent, in dalbo's words", () => {
    // Act, Assert
    expect(plainResult(authorOf(inWorkspace({ author: "Not An Agent" }).ctx, null))).toStrictEqual({
      success: false,
      error: {
        code: "VALUE_INVALID",
        message:
          "DALBO_AUTHOR: Not An Agent can't be read as AGENT\nan agent is lowercase letters, digits and dashes",
      },
    });
  });

  it("is in a suggested command when --author named it, and not when DALBO_AUTHOR did", () => {
    // Act, Assert
    expect(asMeOf(ME)).toBe(" --author clanker-d-albo-1");
    expect(asMeOf(null)).toBe("");
  });
});
