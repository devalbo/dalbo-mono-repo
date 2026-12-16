import { spawnSync } from "node:child_process";
import { mkdir, readFile, realpath, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { message } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import {
  environmentFrom,
  nodeContext,
  nodeFiles,
  nodeProcesses,
} from "../../../src/adapters/node.ts";
import {
  fileTextSchema,
  pidSchema,
  toolArgSchema,
  toolInputSchema,
  toolSchema,
} from "../../../src/adapters/ports.ts";
import { path } from "../../helpers/fakeContext.ts";
import { configOf } from "../../helpers/storeConfigs.ts";
import { storeConfigSchema } from "../../../src/facts/layout/config.ts";
import { judgedStoreOf } from "../../../src/facts/layout/version.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { JSONL_FS, storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { wsAt } from "../../helpers/parts.ts";

const NODE = toolSchema.parse(process.execPath);
const args = (...raw: readonly string[]) => raw.map((arg) => toolArgSchema.parse(arg));
const HERE = path(tmpdir());
/** dalbo's package folder, found from this test's own place: three up from `tests/unit/adapters`. */
const DALBO_FOLDER = fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/u, "");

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
    await expect(nodeProcesses.run(toolSchema.parse("/no/such/tool"), [], HERE)).rejects.toThrow();
  });
});

describe("nodeFiles", () => {
  let folder = "";
  beforeAll(() => {
    folder = tempFolder("dalbo-files-");
  });

  it("reads a file, and says whether one is there", async () => {
    const file = path(join(folder, "a.txt"));
    expect(await nodeFiles.exists(file)).toBe(false);
    await writeFile(file, "one");
    expect(await nodeFiles.exists(file)).toBe(true);
    expect(await nodeFiles.readText(file)).toBe("one");
  });

  it("follows a link to where it points, and makes a path absolute where there's none", async () => {
    await mkdir(join(folder, "real"));
    await symlink(join(folder, "real"), join(folder, "link"));
    const real = await realpath(join(folder, "real"));
    expect(await nodeFiles.realPath(path(join(folder, "link", "..", "link")))).toBe(real);
    expect(await nodeFiles.realPath(path(join(folder, "none", "..", "nor")))).toBe(
      join(folder, "nor"),
    );
  });

  it("writes a file, making its folders", async () => {
    const file = path(join(folder, "made", "here", "b.md"));
    await nodeFiles.writeText(file, fileTextSchema.parse("two"));
    expect(await nodeFiles.readText(file)).toBe("two");
  });

  it("writes bytes to a new file, making its folders, and refuses one there", async () => {
    const file = path(join(folder, "zips", "facts.zip"));
    await nodeFiles.writeBytes(file, new Uint8Array([0x50, 0x4b]));
    expect(await readFile(file)).toEqual(Buffer.from([0x50, 0x4b]));
    await expect(nodeFiles.writeBytes(file, new Uint8Array([1]))).rejects.toThrow(/EEXIST/u);
    expect(await readFile(file)).toEqual(Buffer.from([0x50, 0x4b]));
    expect(await nodeFiles.readBytes(file)).toEqual(new Uint8Array([0x50, 0x4b]));
  });
});

describe("nodeFiles, for the pending file (slice-013a)", () => {
  let folder = "";
  beforeAll(() => {
    folder = tempFolder("dalbo-pending-");
  });

  it("appends, making the file and its folders; renames; removes, and nothing when it's gone", async () => {
    const file = path(join(folder, "pending", "rows.jsonl"));
    await nodeFiles.appendText(file, fileTextSchema.parse("one\n"));
    await nodeFiles.appendText(file, fileTextSchema.parse("two\n"));
    const aside = path(`${file}.aside`);
    await nodeFiles.rename(file, aside);
    expect(await nodeFiles.exists(file)).toBe(false);
    expect(await nodeFiles.readText(aside)).toBe("one\ntwo\n");
    await nodeFiles.remove(aside);
    await nodeFiles.remove(aside);
    expect(await nodeFiles.exists(aside)).toBe(false);
    await expect(nodeFiles.rename(file, aside)).rejects.toThrow(/ENOENT/u);
  });

  it("lists a folder's files, whole paths, none for no folder; and says which is a folder (slice-012b)", async () => {
    const pending = path(join(folder, "listed"));
    await nodeFiles.appendText(path(join(pending, "a.jsonl")), fileTextSchema.parse("a\n"));
    expect(await nodeFiles.list(pending)).toEqual([join(pending, "a.jsonl")]);
    expect(await nodeFiles.list(path(join(folder, "none")))).toEqual([]);
    expect(await nodeFiles.isFolder(pending)).toBe(true);
    expect(await nodeFiles.isFolder(path(join(pending, "a.jsonl")))).toBe(false);
    expect(await nodeFiles.isFolder(path(join(folder, "none")))).toBe(false);
  });
});

describe("nodeProcesses, for a drain left behind (slice-012b)", () => {
  it("says its own process runs, and one that's ended doesn't, and one not its to signal does", async () => {
    expect(await nodeProcesses.running(nodeProcesses.pid)).toBe(true);
    const ended = pidSchema.parse(spawnSync(process.execPath, ["-e", ""]).pid);
    expect(await nodeProcesses.running(ended)).toBe(false);
    vi.spyOn(process, "kill").mockImplementationOnce(() => {
      throw Object.assign(new Error("EPERM"), { code: "EPERM" });
    });
    expect(await nodeProcesses.running(pidSchema.parse(1))).toBe(true);
  });
});

describe("environmentFrom", () => {
  it("reads home, the store overrides, DALBO_AUTHOR, DALBO_STORE and DALBO_MACHINE", () => {
    expect(
      environmentFrom({
        HOME: "/home/me",
        DALBO_STORE_DIR: "/shared",
        TEST_DALBO_STORE_DIR: "/test",
        DALBO_AUTHOR: "cl-vk7",
        DALBO_STORE: "sqlite",
        DALBO_MACHINE: "the desk",
      }),
    ).toEqual({
      home: "/home/me",
      dalboFolder: DALBO_FOLDER,
      storeDir: "/shared",
      testStoreDir: "/test",
      testNow: null,
      node: process.versions.node,
      author: "cl-vk7",
      store: "sqlite",
      machine: "the desk",
    });
  });

  it("takes an unset or empty override as none", () => {
    expect(environmentFrom({ HOME: "/home/me", DALBO_STORE_DIR: "", DALBO_AUTHOR: "" })).toEqual({
      home: "/home/me",
      dalboFolder: DALBO_FOLDER,
      storeDir: null,
      testStoreDir: null,
      testNow: null,
      node: process.versions.node,
      author: null,
      store: null,
      machine: null,
    });
  });

  it("throws without a home", () => {
    expect(() => environmentFrom({})).toThrow("dalbo: HOME is not set");
    expect(() => environmentFrom({ HOME: "" })).toThrow("dalbo: HOME is not set");
  });
});

describe("nodeContext, TEST_DALBO_SYNC_WAIT_MS (slice-022a, A17)", () => {
  it("reads it under TEST_DALBO_STORE_DIR alone, and refuses one that isn't whole milliseconds", () => {
    const wait = { HOME: "/h", TEST_DALBO_STORE_DIR: "/t" };
    expect(nodeContext({ ...wait, TEST_DALBO_SYNC_WAIT_MS: "30000" }).facts).toBeDefined();
    expect(nodeContext({ HOME: "/h", TEST_DALBO_SYNC_WAIT_MS: "soon" }).facts).toBeDefined();
    expect(() => nodeContext({ ...wait, TEST_DALBO_SYNC_WAIT_MS: "soon" })).toThrow(
      "dalbo: TEST_DALBO_SYNC_WAIT_MS is not a whole number of ms, as 30000: soon",
    );
  });
});

describe("environmentFrom, TEST_DALBO_NOW (slice-003a3, Design 11)", () => {
  it("reads TEST_DALBO_NOW under TEST_DALBO_STORE_DIR alone, and refuses one that isn't a time", () => {
    const now = "2026-12-14T23:59:59.999Z";
    expect(
      environmentFrom({ HOME: "/h", TEST_DALBO_STORE_DIR: "/t", TEST_DALBO_NOW: now }).testNow,
    ).toBe(Date.parse(now));
    expect(environmentFrom({ HOME: "/h", TEST_DALBO_NOW: now }).testNow).toBeNull();
    expect(() =>
      environmentFrom({ HOME: "/h", TEST_DALBO_STORE_DIR: "/t", TEST_DALBO_NOW: "tomorrow" }),
    ).toThrow("dalbo: TEST_DALBO_NOW is not a time, as 2026-12-14T09:30:00.000Z: tomorrow");
  });
});

describe("nodeContext", () => {
  it("prints a line to stdout and reads a clock", () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    const ctx = nodeContext({ HOME: "/home/me" });
    ctx.print(shownWords("hello"));
    expect(write).toHaveBeenCalledWith("hello\n");
    write.mockRestore();
    expect(ctx.now()).toBeGreaterThan(0);
  });

  it("reads TEST_DALBO_NOW's time as its clock, under TEST_DALBO_STORE_DIR (Design 11)", () => {
    const ctx = nodeContext({
      HOME: "/home/me",
      TEST_DALBO_STORE_DIR: "/test",
      TEST_DALBO_NOW: "2026-12-14T00:00:00.000Z",
    });
    expect(ctx.now()).toBe(Date.parse("2026-12-14T00:00:00.000Z"));
  });

  it("prints a refusal that comes with output to stderr (Design 21)", () => {
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    nodeContext({ HOME: "/home/me" }).printError(shownWords("dalbo: CODE: no"));
    expect(write).toHaveBeenCalledWith("dalbo: CODE: no\n");
    write.mockRestore();
  });

  it("says stderr's messages as stderr's terminal wants, not stdout's (stdout sent to a file)", () => {
    const was = {
      out: process.stdout.isTTY,
      err: process.stderr.isTTY,
      cols: process.stderr.columns,
    };
    Object.assign(process.stdout, { isTTY: false });
    Object.assign(process.stderr, { isTTY: true, columns: 40 });
    const ctx = nodeContext({ HOME: "/home/me", NO_COLOR: "1" });
    const long = message`one two three four five six seven eight nine ten eleven twelve`;
    const [toFile, toTerminal] = [ctx.say(long), ctx.sayError(long)];
    Object.assign(process.stdout, { isTTY: was.out });
    Object.assign(process.stderr, { isTTY: was.err, columns: was.cols });
    expect(toFile).not.toContain("\n");
    expect(toTerminal.split("\n").length).toBeGreaterThan(1);
  });

  it("takes dalbo's own timings only when DALBO_TIMINGS is set", () => {
    expect(nodeContext({ HOME: "/home/me" }).timings.report()).toBeNull();
    const timed = nodeContext({ HOME: "/home/me", DALBO_TIMINGS: "1" });
    expect(timed.timings.report()).toMatch(/^dalbo: timings, in ms, [\d.]+ in all:$/u);
  });
});

describe("nodeContext, the JSON store's words", () => {
  it("says what the JSON store says of a torn line on stderr, in dalbo's words (slice-003a3)", async () => {
    const folder = tempFolder("dalbo-node-json-");
    const store = storeFolderSchema.parse(join(folder, "store"));
    await mkdir(store);
    await mkdir(join(folder, "records", "store", "agents"), { recursive: true });
    await writeFile(join(folder, "records", "store", "agents", "agents.log.jsonl"), "{");
    const config = configOf("trio");
    const trio = storeConfigSchema.parse({
      ...config,
      stores: config.stores.map((entry) =>
        entry.type === JSONL_FS ? { ...entry, config: { root: join(folder, "records") } } : entry,
      ),
    });
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const ctx = nodeContext({ HOME: "/home/me", NO_COLOR: "1" });
    const opened = await ctx.facts.open(judgedStoreOf(store, { is: "current" }, trio), {
      kind: JSONL_FS,
      author: agentSchema.parse("cl-vk7"),
      relay: relayAddressSchema.parse(wsAt("localhost:9/")),
      held: null,
    });
    await opened.list("agentAdded");
    expect(write).toHaveBeenCalledWith(
      "dalbo: store/agents/agents.log.jsonl: its last line was torn, a write stopped partway; dropped (1 bytes)\n",
    );
    write.mockRestore();
  });
});
