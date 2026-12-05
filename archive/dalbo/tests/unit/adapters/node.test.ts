import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  environmentFrom,
  nodeContext,
  isAlive,
  nodeFiles,
  nodeProcesses,
  endOnClosedPipe,
} from "../../../src/adapters/node.ts";

describe("nodeProcesses", () => {
  it("runs a process and collects what it printed and its exit code", async () => {
    const output = await nodeProcesses.run(
      process.execPath,
      ["-e", "process.stdout.write('out');process.stderr.write('err');process.exit(3)"],
      tmpdir(),
    );
    expect(output).toEqual({ code: 3, stdout: "out", stderr: "err" });
  });

  it("streams a process and resolves to its exit code", async () => {
    expect(await nodeProcesses.stream(process.execPath, ["-e", "process.exit(4)"], tmpdir())).toBe(
      4,
    );
  });

  it("treats a process killed by a signal as exit 1", async () => {
    const killSelf = ["-e", "process.kill(process.pid, 'SIGTERM')"];
    expect((await nodeProcesses.run(process.execPath, killSelf, tmpdir())).code).toBe(1);
    expect(await nodeProcesses.stream(process.execPath, killSelf, tmpdir())).toBe(1);
  });

  it("rejects when the command doesn't exist", async () => {
    await expect(nodeProcesses.run("/no/such/tool", [], tmpdir())).rejects.toThrow();
    await expect(nodeProcesses.stream("/no/such/tool", [], tmpdir())).rejects.toThrow();
  });
});

describe("nodeFiles", () => {
  let dir = "";
  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), "dalbo-files-"));
  });
  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("writes and appends, creating folders, and reads back", async () => {
    const written = join(dir, "a", "b.txt");
    const appended = join(dir, "c", "d.txt");
    expect(await nodeFiles.exists(written)).toBe(false);
    await nodeFiles.writeText(written, "one");
    await nodeFiles.appendText(appended, "x");
    await nodeFiles.appendText(appended, "y");
    expect(await nodeFiles.exists(written)).toBe(true);
    expect(await nodeFiles.readText(written)).toBe("one");
    expect(await nodeFiles.readText(appended)).toBe("xy");
    await nodeFiles.remove(written);
    await nodeFiles.remove(written);
    expect(await nodeFiles.exists(written)).toBe(false);
  });

  it("links a path to a target relative to its folder, creating the folder", async () => {
    await nodeFiles.writeText(join(dir, "skills", "x", "SKILL.md"), "skill");
    const link = join(dir, ".claude", "skills", "x");
    await nodeFiles.link("../../skills/x", link);
    expect(await nodeFiles.readText(join(link, "SKILL.md"))).toBe("skill");
  });
});

describe("environmentFrom", () => {
  it("reads home, CI and the history and store overrides", () => {
    const env = environmentFrom({
      HOME: "/h",
      CI: "true",
      DALBO_HISTORY_DIR: "/hist",
      DALBO_STORE_DIR: "/store",
      TEST_DALBO_STORE_DIR: "/test-store",
    });
    expect(env).toMatchObject({
      home: "/h",
      ci: true,
      historyDir: "/hist",
      storeDir: "/store",
      testStoreDir: "/test-store",
    });
    expect(env.machine).not.toBe("");
    expect(env.pid).toBe(process.pid);
  });

  it("treats an empty or false CI as not CI", () => {
    expect(environmentFrom({ HOME: "/h", CI: "" }).ci).toBe(false);
    expect(environmentFrom({ HOME: "/h", CI: "false" }).ci).toBe(false);
    expect(environmentFrom({ HOME: "/h" }).ci).toBe(false);
  });

  it("throws without a home", () => {
    expect(() => environmentFrom({})).toThrow("HOME is not set");
    expect(() => environmentFrom({ HOME: "" })).toThrow("HOME is not set");
  });
});

describe("nodeContext", () => {
  it("prints a line to stdout and reads a clock", () => {
    const write = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const ctx = nodeContext({ HOME: "/h" });
    ctx.print("hello");
    expect(write).toHaveBeenCalledWith("hello\n");
    write.mockRestore();
    expect(ctx.now()).toBeGreaterThan(0);
  });

  it("sleeps", async () => {
    const ctx = nodeContext({ HOME: "/h" });
    const before = Date.now();
    await ctx.sleep(5);
    expect(Date.now() - before).toBeGreaterThanOrEqual(4);
  });
});

/** A kill that fails with this code, as Node's does. */
const throwing = (code: string) => () => {
  throw Object.assign(new Error(code), { code });
};

describe("isAlive", () => {
  it("is true for this process, and for one another user owns; false for one that's gone", () => {
    expect(isAlive(process.pid)).toBe(true);
    expect(isAlive(1, throwing("EPERM"))).toBe(true);
    expect(isAlive(1, throwing("ESRCH"))).toBe(false);
    expect(nodeProcesses.isAlive(process.pid)).toBe(true);
  });
});

/** A stream error with its code, as Node gives one. */
const fail = (code: string) => Object.assign(new Error(code), { code });

describe("endOnClosedPipe", () => {
  it("stops quietly when the reader closes the pipe, and throws any other stream error", () => {
    let listener: ((error: NodeJS.ErrnoException) => void) | undefined;
    const stream = {
      on: (_event: "error", given: (error: NodeJS.ErrnoException) => void) => {
        listener = given;
      },
    };
    let exits = 0;
    endOnClosedPipe(stream, () => {
      exits += 1;
    });
    listener?.(fail("EPIPE"));
    expect(exits).toBe(1);
    expect(() => listener?.(fail("EIO"))).toThrow("EIO");
    expect(exits).toBe(1);
  });
});
