import { describe, expect, it } from "vitest";
import { succeeded } from "../../../src/commands/result.ts";
import { asMeOf, authorOf, builtKindOf } from "../../../src/commands/storeChoice.ts";
import { agentSchema } from "dalbo-facts";
import { type FakeOptions, fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { plainResult } from "../../helpers/plainError.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const inWorkspace = (options: FakeOptions) => fakeContext({ files: workspaceFiles(), ...options });

describe("the author (slice-002a2, Design 2)", () => {
  it("is --author, over DALBO_AUTHOR, or DALBO_AUTHOR alone", () => {
    // Arrange
    const shell = inWorkspace({ author: "cl-vk7" });

    // Act, Assert
    expect(authorOf(shell.ctx, ME)).toEqual(succeeded(ME));
    expect(authorOf(shell.ctx, null)).toEqual(succeeded("cl-vk7"));
  });

  it("is refused with neither, saying how to set it for the shell", () => {
    // Act, Assert
    expect(plainResult(authorOf(inWorkspace({}).ctx, null))).toEqual({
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
    expect(plainResult(authorOf(inWorkspace({ author: "Not An Agent" }).ctx, null))).toEqual({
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

describe("the store import builds (slice-002a2, Design 1; slice-003a3, part 4)", () => {
  it("is parity unless DALBO_STORE says sqlite or evolu", () => {
    // Act, Assert
    expect(builtKindOf(inWorkspace({}).ctx)).toEqual(succeeded("parity"));
    expect(builtKindOf(inWorkspace({ store: "sqlite" }).ctx)).toEqual(succeeded("sqlite"));
    expect(builtKindOf(inWorkspace({ store: "evolu" }).ctx)).toEqual(succeeded("evolu"));
  });

  it("refuses a DALBO_STORE it can't read, naming the five", () => {
    // Act, Assert
    expect(plainResult(builtKindOf(inWorkspace({ store: "postgres" }).ctx))).toEqual({
      success: false,
      error: {
        code: "VALUE_INVALID",
        message:
          "DALBO_STORE: postgres can't be read as STORE\ngive jsonl-fs, sqlite, evolu, parity, or trio, or leave it unset for parity",
      },
    });
  });
});
