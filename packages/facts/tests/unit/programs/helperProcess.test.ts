import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Helper, scratchFolder, startedIn } from "dalbo-facts/shared-test";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";

/** A program a test starts beside itself, waited for till it says it's ready (slice-062). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ENDS = "process.exitCode = 3;";
const WAITS = 'process.stdin.resume(); process.stdout.write("ready");';

/** A program of `source` alone, started. */
const startedOf = (source: typeof ENDS | typeof WAITS): Promise<Helper> => {
  const { folder } = scratchFolder();
  writeFileSync(join(folder, "program.mjs"), source);
  return startedIn(folder, "program.mjs", []);
};

describe("a program started beside a test", () => {
  it("is refused at once where it ends before it's ready, and not waited for", async () => {
    // Act
    const started = startedOf(ENDS);

    // Assert
    await expect(started).rejects.toThrow("program.mjs ended before it was ready, with 3");
  });

  it("is given once it's ready, and gone once it's released", async () => {
    // Arrange
    const started = await startedOf(WAITS);

    // Act
    const released = started.release();

    // Assert
    await expect(released).resolves.toBeUndefined();
  });
});
