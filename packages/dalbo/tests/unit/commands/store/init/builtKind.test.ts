import { describe, expect, it } from "vitest";
import { succeeded } from "#src/commands/result.ts";
import { builtKindOf } from "#src/commands/store/init/builtKind.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { plainResult } from "#tests/helpers/plainError.ts";

const inWorkspace = (options: FakeOptions) =>
  fakeContext({ files: workspaceFiles("dalbo-mono-repo"), ...options });

describe("the store import builds (slice-002a2, Design 1; slice-003a3, part 4)", () => {
  it("is parity unless DALBO_STORE says sqlite or evolu", () => {
    // Act, Assert
    expect(builtKindOf(inWorkspace({}).ctx)).toStrictEqual(succeeded("parity"));
    expect(builtKindOf(inWorkspace({ store: "sqlite" }).ctx)).toStrictEqual(succeeded("sqlite"));
    expect(builtKindOf(inWorkspace({ store: "evolu" }).ctx)).toStrictEqual(succeeded("evolu"));
  });

  it("refuses a DALBO_STORE it can't read, naming the five", () => {
    // Act, Assert
    expect(plainResult(builtKindOf(inWorkspace({ store: "postgres" }).ctx))).toStrictEqual({
      success: false,
      error: {
        code: "VALUE_INVALID",
        message:
          "DALBO_STORE: postgres can't be read as STORE\ngive jsonl-fs, sqlite, evolu, parity, or trio, or leave it unset for parity",
      },
    });
  });
});
