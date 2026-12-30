import { message } from "@optique/core/message";
import { describe, expect, it, vi } from "vitest";
import { shownWords } from "dalbo-brands";
import { storeFolderSchema } from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { nodeContext } from "#src/adapters/node.ts";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("nodeContext, which dalbo is running (slice-045b)", () => {
  it("is the source at its checkout's commit, and says none under TEST_DALBO_STORE_DIR", async () => {
    // Arrange
    const [real, test] = [
      nodeContext({ HOME: "/h" }),
      nodeContext({ HOME: "/h", TEST_DALBO_STORE_DIR: "/t" }),
    ];

    // Act
    const running = await real.itself.running(real.env.dalboFolder);
    const tested = await test.itself.running(test.env.dalboFolder);
    const said = [running, tested];

    // Assert
    expect(JSON.stringify(said)).toMatch(
      /^\[\{"kind":"source","commit":"[0-9a-f]{40}"\},\{"kind":"source","commit":null\}\]$/u,
    );
  });
});

describe("nodeContext, TEST_DALBO_SYNC_WAIT_MS (slice-022a, A17)", () => {
  it("reads it under TEST_DALBO_STORE_DIR alone, and refuses one that isn't whole milliseconds", () => {
    // Arrange
    const wait = { HOME: "/h", TEST_DALBO_STORE_DIR: "/t" };

    // Act, Assert
    expect(nodeContext({ ...wait, TEST_DALBO_SYNC_WAIT_MS: "30000" }).facts).toBeDefined();
    expect(nodeContext({ HOME: "/h", TEST_DALBO_SYNC_WAIT_MS: "soon" }).facts).toBeDefined();
    expect(() => nodeContext({ ...wait, TEST_DALBO_SYNC_WAIT_MS: "soon" })).toThrow(
      "dalbo: TEST_DALBO_SYNC_WAIT_MS is not a whole number of ms, as 30000: soon",
    );
  });
});

describe("nodeContext, TEST_DALBO_LOCK_WAIT_MS (slice-033, Design 1)", () => {
  it("reads it under TEST_DALBO_STORE_DIR alone, and refuses one that isn't whole milliseconds", () => {
    // Arrange
    const wait = { HOME: "/h", TEST_DALBO_STORE_DIR: "/t" };

    // Act, Assert
    expect(nodeContext({ ...wait, TEST_DALBO_LOCK_WAIT_MS: "0" }).facts).toBeDefined();
    expect(nodeContext({ HOME: "/h", TEST_DALBO_LOCK_WAIT_MS: "soon" }).facts).toBeDefined();
    expect(() => nodeContext({ ...wait, TEST_DALBO_LOCK_WAIT_MS: "0.2" })).toThrow(
      "dalbo: TEST_DALBO_LOCK_WAIT_MS is not a whole number of ms, as 200: 0.2",
    );
  });

  it("is what the lock is waited for", async () => {
    // Arrange
    const { folder } = scratchFolder();
    const at = storeFolderSchema.parse(folder);
    const { facts } = nodeContext({
      HOME: "/h",
      TEST_DALBO_STORE_DIR: folder,
      TEST_DALBO_LOCK_WAIT_MS: "0",
    });
    const other = await lockHolder(at);

    // Act, Assert
    try {
      await expect(facts.holdingLock(at, () => Promise.resolve(7))).rejects.toThrow("after 0 ms");
    } finally {
      await other.release();
    }
  });
});

describe("nodeContext", () => {
  it("prints a line to stdout and reads a clock", () => {
    // Arrange
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    const ctx = nodeContext({ HOME: "/home/me" });

    // Act
    ctx.print(shownWords("hello"));

    // Assert
    expect(write).toHaveBeenCalledWith("hello\n");
    write.mockRestore();

    // Act, Assert
    expect(ctx.now()).toBeGreaterThan(0);
  });

  it("reads TEST_DALBO_NOW's time as its clock, under TEST_DALBO_STORE_DIR (Design 11)", () => {
    // Arrange
    const ctx = nodeContext({
      HOME: "/home/me",
      TEST_DALBO_STORE_DIR: "/test",
      TEST_DALBO_NOW: "2026-12-14T00:00:00.000Z",
    });

    // Act, Assert
    expect(ctx.now()).toBe(Date.parse("2026-12-14T00:00:00.000Z"));
  });
});

describe("nodeContext, on stderr", () => {
  it("prints a refusal that comes with output to stderr (Design 21)", () => {
    // Arrange
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    // Act
    nodeContext({ HOME: "/home/me" }).printError(shownWords("dalbo: CODE: no"));

    // Assert
    expect(write).toHaveBeenCalledWith("dalbo: CODE: no\n");
    write.mockRestore();
  });

  it("says stderr's messages as stderr's terminal wants, not stdout's (stdout sent to a file)", () => {
    // Arrange
    const was = {
      out: process.stdout.isTTY,
      err: process.stderr.isTTY,
      cols: process.stderr.columns,
    };
    Object.assign(process.stdout, { isTTY: false });
    Object.assign(process.stderr, { isTTY: true, columns: 40 });
    const ctx = nodeContext({ HOME: "/home/me", NO_COLOR: "1" });
    const long = message`one two three four five six seven eight nine ten eleven twelve`;

    // Act
    const [toFile, toTerminal] = [ctx.say(long), ctx.sayError(long)];
    Object.assign(process.stdout, { isTTY: was.out });
    Object.assign(process.stderr, { isTTY: was.err, columns: was.cols });

    // Assert
    expect(toFile).not.toContain("\n");
    expect(toTerminal.split("\n").length).toBeGreaterThan(1);
  });
});

describe("nodeContext, dalbo's own timings", () => {
  it("are taken only when DALBO_TIMINGS is set", () => {
    // Act, Assert
    expect(nodeContext({ HOME: "/home/me" }).timings.report()).toBeNull();

    // Arrange
    const timed = nodeContext({ HOME: "/home/me", DALBO_TIMINGS: "1" });

    // Act, Assert
    expect(timed.timings.report()).toMatch(
      /^dalbo: timings, in ms, [\d.]+ in all:\n {2}compile cache: (?:on|off)$/u,
    );
  });
});
