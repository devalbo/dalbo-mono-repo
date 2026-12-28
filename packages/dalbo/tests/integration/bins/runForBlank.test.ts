import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { dalbo, freshWorkspace } from "#tests/helpers/realDalbo.ts";

/** What a run of checks is for is read as every command starts (slice-003a4; cl-rp1/880): one that's blank is no command's trouble. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("DALBO_CHECK_FOR, with nothing but spaces in it", () => {
  it.each(["help", "slices"])("stops no other command: %s", async (command) => {
    // Arrange
    const workspace = await freshWorkspace();
    const as = { DALBO_AUTHOR: "devalbo" };

    // Act
    const without = await dalbo(workspace, [command], as);
    const blank = await dalbo(workspace, [command], { ...as, DALBO_CHECK_FOR: "  " });

    // Assert
    expect(blank).toStrictEqual(without);
    expect(blank.stderr + blank.stdout).not.toContain("ZodError");
  });
});
