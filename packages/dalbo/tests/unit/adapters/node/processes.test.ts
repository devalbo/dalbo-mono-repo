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
    const output = await nodeProcesses.run(
      NODE,
      args("-e", "process.stdout.write('out');process.stderr.write('err');process.exit(3)"),
      HERE,
    );
    expect(output).toEqual({ code: 3, stdout: "out", stderr: "err" });
  });

  it("gives a process its input on stdin", async () => {
    const echo = args("-e", "process.stdin.pipe(process.stdout)");
    const output = await nodeProcesses.run(NODE, echo, HERE, toolInputSchema.parse("fed in"));
    expect(output).toEqual({ code: 0, stdout: "fed in", stderr: "" });
  });

  it("treats a process killed by a signal as exit 1", async () => {
    const killSelf = args("-e", "process.kill(process.pid, 'SIGTERM')");
    expect((await nodeProcesses.run(NODE, killSelf, HERE)).code).toBe(1);
  });

  it("rejects when the program doesn't exist", async () => {
    await expect(nodeProcesses.run(toolSchema.parse("/no/such/tool"), [], HERE)).rejects.toThrow(
      "ENOENT",
    );
  });
});

describe("nodeProcesses, for a drain left behind (slice-012b)", () => {
  it("says its own process runs, and one that's ended doesn't, and one not its to signal does", async () => {
    expect(await nodeProcesses.running(nodeProcesses.pid)).toBe(true);
    const { stdout } = await nodeProcesses.run(NODE, args("-p", "process.pid"), HERE);
    const ended = pidSchema.parse(Number(stdout));
    expect(await nodeProcesses.running(ended)).toBe(false);
    vi.spyOn(process, "kill").mockImplementationOnce(() => {
      throw Object.assign(new Error("EPERM"), { code: "EPERM" });
    });
    expect(await nodeProcesses.running(pidSchema.parse(1))).toBe(true);
  });
});
