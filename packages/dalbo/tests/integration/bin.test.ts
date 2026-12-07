import { spawn } from "node:child_process";
import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  type FilePath,
  filePathSchema,
  toolArgSchema,
  type ToolOutput,
  toolOutputSchema,
} from "../../src/adapters/ports.ts";
import {
  type RelayAddress,
  relayAddressSchema,
  relayFolderSchema,
  type RunningRelay,
  startRelay,
} from "../../src/facts/relay.ts";

/**
 * The real binary, `node bin/dalbo.ts`, as a child process: what the unit tests' fakes can't show,
 * how it exits, what reaches stdout and stderr, and what lands in the stores. Each run is in a
 * workspace of its own, with `TEST_DALBO_STORE_DIR` naming its store folder, so dalbo never asks
 * git for anything. The test serves a relay, so Evolu syncs rather than waiting for one.
 */

const BIN = join(import.meta.dirname, "..", "..", "bin", "dalbo.ts");

/** Each test spawns dalbo (Node and its imports) several times, each opening both stores. */
const SPAWNS_MS = 60_000;

interface Ran {
  readonly code: number | null;
  readonly stdout: ToolOutput;
  readonly stderr: ToolOutput;
}

/** A workspace in a fresh folder: pnpm-workspace.yaml and a root package.json naming the repo. */
const freshWorkspace = async (): Promise<FilePath> => {
  const folder = filePathSchema.parse(await mkdtemp(join(tmpdir(), "dalbo-bin-")));
  await writeFile(join(folder, "pnpm-workspace.yaml"), "packages: []\n");
  await writeFile(join(folder, "package.json"), JSON.stringify({ name: "dalbo-mono-repo" }));
  return folder;
};

/** Runs dalbo with `args` in `workspace`, its store in the workspace's `store`. */
const dalbo = async (
  workspace: FilePath,
  raw: readonly string[],
  more: Readonly<Record<string, string>> = {},
): Promise<Ran> => {
  const args = raw.map((arg) => toolArgSchema.parse(arg));
  const child = spawn(process.execPath, [BIN, ...args], {
    cwd: workspace,
    env: {
      ...process.env,
      NO_COLOR: "1",
      TEST_DALBO_STORE_DIR: join(workspace, "store"),
      // Not the running shell's: a test names its author, or has none (slice-002a2, Design 2).
      DALBO_AUTHOR: "",
      ...more,
    },
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk: Buffer) => {
    stdout += chunk.toString();
  });
  child.stderr.on("data", (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  const code = await new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  return { code, stdout: toolOutputSchema.parse(stdout), stderr: toolOutputSchema.parse(stderr) };
};

const relay: { running?: RunningRelay } = {};
beforeAll(async () => {
  relay.running = await startRelay(
    relayFolderSchema.parse(await mkdtemp(join(tmpdir(), "dalbo-bin-relay-"))),
    0,
  );
});
afterAll(async () => {
  await relay.running?.stop();
});

/** The test's relay, for every command that opens Evolu. */
/** Nothing listens on port 9 (discard): the address before the relay has started. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");
const viaRelay = (): readonly [string, RelayAddress] => [
  "--relay",
  relay.running?.address ?? NO_RELAY,
];

const ADD = [
  "slice",
  "add",
  "--name",
  "promote the minimum from the archive",
  "--plan",
  "docs/dalbo/plans/slice-001-promote-minimum.md",
  "--author",
  "devalbo",
];

/** A shell with `DALBO_AUTHOR` set, as devalbo's is (slice-002a2, Design 2). */
const AS_DEVALBO = { DALBO_AUTHOR: "devalbo" } as const;

const SLICES = [
  "slice-001  building  clanker-d-albo-1  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md",
  "slice-002  -  -  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md",
  "",
].join("\n");

describe("bin/dalbo.ts", { timeout: SPAWNS_MS }, () => {
  it("prints its usage for help and exits 0; exits 2 for a command it doesn't know", async () => {
    const workspace = await freshWorkspace();
    const help = await dalbo(workspace, ["help"]);
    expect(help).toMatchObject({ code: 0, stderr: "" });
    expect(help.stdout).toMatch(/^usage:\n {2}dalbo slice add/u);
    const unknown = await dalbo(workspace, ["agents"]);
    expect(unknown).toMatchObject({ code: 2, stderr: "" });
    expect(unknown.stdout).toMatch(/^usage:/u);
  });
});

describe("bin/dalbo.ts: validation's commands", { timeout: SPAWNS_MS }, () => {
  it("runs validation's commands, writing both stores and reading each", async () => {
    const workspace = await freshWorkspace();
    expect(await dalbo(workspace, ["slices"], AS_DEVALBO)).toEqual({
      code: 0,
      stdout: "dalbo: no slices\n",
      stderr: "",
    });
    const added = await dalbo(workspace, [...ADD, ...viaRelay()]);
    expect(added).toMatchObject({ code: 0, stderr: "" });
    expect(added.stdout).toMatch(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu\n$/u);
    expect((await dalbo(workspace, [...ADD, ...viaRelay()])).stdout).toMatch(/^dalbo: slice-002 /u);
    const assign = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
    expect((await dalbo(workspace, [...assign, ...viaRelay()])).code).toBe(0);
    const set = ["slice", "set", "slice-001", "--state", "building", "--author", "devalbo"];
    expect((await dalbo(workspace, [...set, ...viaRelay()])).code).toBe(0);
    expect(await dalbo(workspace, ["slices"], AS_DEVALBO)).toEqual({
      code: 0,
      stdout: SLICES,
      stderr: "",
    });
    // Each store alone, as DALBO_STORE picks it for tests (slice-002a2, Design 1).
    for (const store of ["sqlite", "evolu"]) {
      const alone = await dalbo(workspace, ["slices", ...viaRelay()], {
        ...AS_DEVALBO,
        DALBO_STORE: store,
      });
      expect(alone).toEqual({ code: 0, stdout: SLICES, stderr: "" });
    }
    expect((await readdir(join(workspace, "store"))).toSorted()).toEqual([
      "dalbo-db-evolu",
      "dalbo-db.sqlite",
    ]);
  });
});

describe("bin/dalbo.ts: its own timings", { timeout: SPAWNS_MS }, () => {
  it("prints them on stderr after the output, with DALBO_TIMINGS, the output unchanged", async () => {
    const workspace = await freshWorkspace();
    const added = await dalbo(workspace, [...ADD, ...viaRelay()], { DALBO_TIMINGS: "1" });
    expect(added.code).toBe(0);
    expect(added.stdout).toMatch(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu\n$/u);
    expect(added.stderr).toMatch(/^dalbo: timings, in ms, [\d.]+ in all:\n/u);
    for (const part of ["sqlite open", "sqlite write", "evolu open", "evolu write"]) {
      expect(added.stderr).toMatch(new RegExp(`\n  ${part}(?: ×\\d+)?  [\\d.]+\n`, "u"));
    }
  });
});

describe("bin/dalbo.ts: refusals", { timeout: SPAWNS_MS }, () => {
  it("refuses what validation expects it to, on stdout, with exit code 2", async () => {
    const workspace = await freshWorkspace();
    await dalbo(workspace, [...ADD, ...viaRelay()]);
    await dalbo(workspace, [
      "slice",
      "set",
      "slice-001",
      "--state",
      "building",
      "--author",
      "devalbo",
      ...viaRelay(),
    ]);
    const unsigned = ["slice", "set", "slice-001", "--state", "planned"];
    expect(await dalbo(workspace, unsigned)).toEqual({
      code: 2,
      stdout:
        "dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one\n  set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>\n",
      stderr: "",
    });
    const named = await dalbo(workspace, [...unsigned, ...viaRelay()], AS_DEVALBO);
    expect(named).toMatchObject({ code: 0, stderr: "" });
    expect(named.stdout).toMatch(/^dalbo: slice-001 set [\w-]{8} to sqlite and evolu\n$/u);
    const missing = ["slice", "set", "slice-999", "--state", "building", "--author", "devalbo"];
    expect(await dalbo(workspace, [...missing, ...viaRelay()])).toEqual({
      code: 2,
      stdout: "dalbo: SLICE_NOT_FOUND: no slice slice-999\n  add it before setting it\n",
      stderr: "",
    });
    const done = [
      "slice",
      "set",
      "slice-001",
      "--state",
      "landed-on-parent",
      "--author",
      "devalbo",
    ];
    expect(await dalbo(workspace, [...done, ...viaRelay()])).toEqual({
      code: 2,
      stdout:
        "dalbo: SLICE_MOVE_INVALID: slice-001 has no parent to land on\n  a slice at the top lands on main\n",
      stderr: "",
    });
  });
});

describe("bin/dalbo.ts: stores that differ (slice-002a2, Design 1)", { timeout: SPAWNS_MS }, () => {
  it("refuses every command once a fact is in SQLite alone, naming it and facts copy", async () => {
    const workspace = await freshWorkspace();
    const sqliteAlone = { ...AS_DEVALBO, DALBO_STORE: "sqlite" };
    expect(
      (await dalbo(workspace, ["slice", "add", "--name", "one store"], sqliteAlone)).code,
    ).toBe(0);
    for (const words of [["slices"], ["slice", "add", "--name", "another"]]) {
      const refused = await dalbo(workspace, [...words, ...viaRelay()], AS_DEVALBO);
      expect(refused.code).toBe(2);
      expect(refused.stdout).toMatch(
        /^dalbo: STORE_PARITY: the stores differ: slice slice-001 [\w-]{8} isn't in evolu\n {2}copy what each is missing: pnpm dalbo facts copy\n$/u,
      );
    }
  });
});

describe("bin/dalbo.ts: facts copy (slice-002a2, Design 5)", { timeout: SPAWNS_MS }, () => {
  it("copies what each store is missing, another author's Evolu fact too, and parity holds", async () => {
    const workspace = await freshWorkspace();
    const mine = await dalbo(workspace, ["slice", "add", "--name", "mine"], {
      ...AS_DEVALBO,
      DALBO_STORE: "sqlite",
    });
    expect(mine.code).toBe(0);
    const theirs = await dalbo(workspace, ["slice", "add", "--name", "theirs", ...viaRelay()], {
      DALBO_AUTHOR: "cl-b",
      DALBO_STORE: "evolu",
    });
    expect(theirs.code).toBe(0);
    const copied = await dalbo(workspace, ["facts", "copy", ...viaRelay()], AS_DEVALBO);
    expect(copied).toMatchObject({ code: 0, stderr: "" });
    const lines = copied.stdout.split("\n").filter(Boolean);
    expect(lines).toHaveLength(2);
    for (const to of ["sqlite", "evolu"]) {
      expect(lines).toContainEqual(
        expect.stringMatching(
          new RegExp(`^dalbo: copied slice slice-001 [\\w-]{8} to ${to}$`, "u"),
        ),
      );
    }
    // The stores agree: parity lists, and each alone lists the same.
    const listed = await dalbo(workspace, ["slices", ...viaRelay()], AS_DEVALBO);
    expect(listed.code).toBe(0);
    for (const store of ["sqlite", "evolu"]) {
      const alone = await dalbo(workspace, ["slices", ...viaRelay()], {
        ...AS_DEVALBO,
        DALBO_STORE: store,
      });
      expect(alone.stdout).toBe(listed.stdout);
    }
    const again = await dalbo(workspace, ["facts", "copy", ...viaRelay()], AS_DEVALBO);
    expect(again.stdout).toBe("dalbo: nothing to copy\n");
  });
});
