import { tmpdir } from "node:os";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { nodeProcesses } from "#src/adapters/node.ts";
import { toolArgSchema, toolInputSchema, toolSchema } from "#src/adapters/ports.ts";
import { pidSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { path } from "#tests/helpers/fakeContext.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const NODE = toolSchema.parse(process.execPath);
const args = (...raw: readonly z.input<typeof toolArgSchema>[]) =>
  raw.map((arg) => toolArgSchema.parse(arg));
const HERE = path(tmpdir());

describe("nodeProcesses", () => {
  it("runs a process and collects what it printed and its exit code", async () => {
    // Act
    const output = await nodeProcesses.run(
      NODE,
      args("-e", "process.stdout.write('out');process.stderr.write('err');process.exit(3)"),
      HERE,
    );

    // Assert
    expect(output).toStrictEqual({ code: 3, stdout: "out", stderr: "err" });
  });

  it("gives a process its input on stdin", async () => {
    // Arrange
    const echo = args("-e", "process.stdin.pipe(process.stdout)");

    // Act
    const output = await nodeProcesses.run(NODE, echo, HERE, toolInputSchema.parse("fed in"));

    // Assert
    expect(output).toStrictEqual({ code: 0, stdout: "fed in", stderr: "" });
  });

  it("treats a process killed by a signal as exit 1", async () => {
    // Arrange
    const killSelf = args("-e", "process.kill(process.pid, 'SIGTERM')");

    // Act, Assert
    const ran = await nodeProcesses.run(NODE, killSelf, HERE);
    expect(ran.code).toBe(1);
  });

  it("rejects when the program doesn't exist", async () => {
    // Act, Assert
    await expect(nodeProcesses.run(toolSchema.parse("/no/such/tool"), [], HERE)).rejects.toThrow(
      "ENOENT",
    );
  });
});

describe("nodeProcesses, for a drain left behind (slice-012b)", () => {
  it("says its own process runs, and one that's ended doesn't, and one not its to signal does", async () => {
    // Act, Assert
    await expect(nodeProcesses.running(nodeProcesses.pid)).resolves.toBe(true);

    // Arrange
    const { stdout } = await nodeProcesses.run(NODE, args("-p", "process.pid"), HERE);
    const ended = pidSchema.parse(Number(stdout));

    // Act, Assert
    await expect(nodeProcesses.running(ended)).resolves.toBe(false);

    // Arrange
    vi.spyOn(process, "kill").mockImplementationOnce(() => {
      throw Object.assign(new Error("EPERM"), { code: "EPERM" });
    });

    // Act, Assert
    await expect(nodeProcesses.running(pidSchema.parse(1))).resolves.toBe(true);
  });
});
