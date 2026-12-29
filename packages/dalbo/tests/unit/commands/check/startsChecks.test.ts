import { existsSync } from "node:fs";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import type { StopSignal } from "#src/adapters/facts.ts";
import { startsChecksOf, type Stoppable } from "#src/adapters/node/processes.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { path } from "#tests/helpers/fakeContext.ts";

/** A program of checks started by a real Node (slice-003a4, Design 2). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const NODE = toolSchema.parse(process.execPath);

/** The process stood in: what listens for each signal, and has it told. */
const processToStop = () => {
  const listening = new Map<StopSignal, () => void>();
  const stoppable: Stoppable = {
    on: (signal, heard) => {
      listening.set(signal, heard);
    },
    off: (signal) => {
      listening.delete(signal);
    },
  };
  return { stoppable, listening };
};

/** A program over `code`, in a folder of its own. */
const started = (code: z.input<typeof toolArgSchema>) => {
  const { stoppable, listening } = processToStop();
  const folder = tempFolder("dalbo-starts-checks-");
  const args = ["-e", code].map((arg) => toolArgSchema.parse(arg));
  return { listening, folder, exited: startsChecksOf(stoppable)(NODE, args, path(folder)) };
};

describe("a program of checks", () => {
  it("gives its own exit, run in the folder it's started in, and leaves nothing listening", async () => {
    // Arrange
    const { listening, folder, exited } = started(
      "require('fs').writeFileSync('here', ''); process.exit(7)",
    );

    // Act
    const code = await exited;

    // Assert
    expect(code).toBe(7);
    expect(existsSync(join(folder, "here"))).toBe(true);
    expect(listening.size).toBe(0);
  });

  it("is outlasted where both are stopped by Ctrl-C, and told of a SIGTERM", async () => {
    // Arrange
    const { listening, exited } = started("setInterval(() => {}, 1000)");

    // Act
    const onCtrlC = listening.get("SIGINT");
    onCtrlC?.();
    listening.get("SIGTERM")?.();
    const code = await exited;

    // Assert
    expect(onCtrlC).toBeDefined();
    expect(code).toBeNull();
  });

  it("is said to be no program where it isn't there", async () => {
    // Arrange
    const { stoppable, listening } = processToStop();
    const none = toolSchema.parse("/no/such/program");

    // Act
    const exited = startsChecksOf(stoppable)(none, [], path(tempFolder("dalbo-starts-checks-")));

    // Assert
    await expect(exited).rejects.toThrow("ENOENT");
    expect(listening.size).toBe(0);
  });
});
