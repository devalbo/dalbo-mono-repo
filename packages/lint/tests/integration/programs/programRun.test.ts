import { join } from "node:path";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { programRun } from "#bin/programRun.ts";

/** What `programRun` says of how a program ended: a check's own exit, or none, never "all is well" (slice-057o). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("how a program ended", () => {
  it.each([
    ["one that ends well", "0", 0],
    ["one that ends by a check's own exit", "process.exitCode = 1", 1],
    ["one that ends as no check does", "process.exitCode = 7", null],
    ["one that's killed", "process.kill(process.pid, 'SIGKILL')", null],
  ])("of %s", async (_what, script, exit) => {
    // Act
    const ran = await programRun(process.execPath, ["-e", script], {});

    // Assert
    expect(ran).toStrictEqual({ exit, stdout: "", stderr: "" });
  });

  it("of one that isn't there", async () => {
    // Arrange
    const nowhere = join(tempFolder("dalbo-program-"), "none");

    // Act
    const ran = await programRun(nowhere, [], {});

    // Assert
    expect(ran).toStrictEqual({ exit: null, stdout: "", stderr: "" });
  });
});
