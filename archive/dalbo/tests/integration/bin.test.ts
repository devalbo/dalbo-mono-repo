import { spawn } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The real binary, `node bin/dalbo.ts`, as a child process: what the unit tests' fakes can't show
 * (how it exits, what reaches stdout and stderr, and what happens when its reader goes away). None
 * of these touch git or a store: every store command reads the repo's first commit to find its
 * store, and no test runs real git.
 */

const BIN = join(import.meta.dirname, "..", "..", "bin", "dalbo.ts");

/**
 * Each test spawns dalbo (Node and its imports) up to seven times; with every package's checks
 * running at once, that can take far longer than vitest's five seconds.
 */
const SPAWNS_MS = 30_000;

interface Ran {
  readonly code: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Runs dalbo with `args` in a folder outside any workspace. With `closeEarly`, the test stops
 * reading at once, as `dalbo … | head -0` would, before dalbo has written anything.
 */
const dalbo = async (
  args: readonly string[],
  closeEarly = false,
  workspace?: string,
): Promise<Ran> => {
  const cwd = workspace ?? (await mkdtemp(join(tmpdir(), "dalbo-bin-")));
  const store = workspace === undefined ? {} : { TEST_DALBO_STORE_DIR: join(workspace, "store") };
  const child = spawn(process.execPath, [BIN, ...args], {
    cwd,
    env: { ...process.env, NO_COLOR: "1", ...store },
  });
  let stdout = "";
  let stderr = "";
  if (closeEarly) {
    child.stdout.destroy();
  } else {
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
  }
  child.stderr.on("data", (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  const code = await new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  return { code, stdout, stderr };
};

describe("bin/dalbo.ts", { timeout: SPAWNS_MS }, () => {
  it("prints its usage for help and exits 0; exits 2 for a command it doesn't know", async () => {
    const help = await dalbo(["help"]);
    expect(help).toMatchObject({ code: 0, stderr: "" });
    expect(help.stdout).toMatch(/^usage:\n {2}dalbo \[all\]/u);
    const unknown = await dalbo(["frobnicate"]);
    expect(unknown).toMatchObject({ code: 2, stderr: "" });
    expect(unknown.stdout).toMatch(/^usage:/u);
  });

  it("refuses an option a command doesn't take, on stdout, with exit code 2", async () => {
    const ran = await dalbo(["roadmap", "--no-such-option"]);
    expect(ran).toMatchObject({ code: 2, stderr: "" });
    expect(ran.stdout).toMatch(/^dalbo: Unexpected option or \w+: \W--no-such-option\W\./u);
  });

  it("prints a report's contract as JSON, needing no store", async () => {
    const ran = await dalbo(["report", "schema", "roadmap"]);
    expect(ran).toMatchObject({ code: 0, stderr: "" });
    expect(JSON.parse(ran.stdout)).toMatchObject({ type: "object" });
  });

  it("stops quietly when its reader goes away, instead of crashing on EPIPE", async () => {
    const ran = await dalbo(["help"], true);
    expect(ran.stderr).toBe("");
    expect(ran.code).toBe(0);
  });
});

/** A workspace with no git: a pnpm workspace file and a named package.json, and its store. */
const workspace = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), "dalbo-workspace-"));
  await writeFile(join(dir, "pnpm-workspace.yaml"), "packages: []\n");
  await writeFile(join(dir, "package.json"), JSON.stringify({ name: "dalbo-itest" }));
  return dir;
};

describe("bin/dalbo.ts with a real store", { timeout: SPAWNS_MS }, () => {
  it("keeps slices between runs, and gives the roadmap and what's next", async () => {
    const dir = await workspace();
    const run = (...args: readonly string[]) =>
      dalbo([...args, "--author", "clanker-t"], false, dir);
    expect((await run("slice", "add", "--name", "base")).stdout).toMatch(
      /^dalbo: slice-001 added /u,
    );
    expect((await run("slice", "add", "--name", "top")).stdout).toMatch(
      /^dalbo: slice-002 added /u,
    );
    expect((await run("slice", "link", "slice-002", "--waits-on", "slice-001")).code).toBe(0);
    const roadmap = await dalbo(["roadmap"], false, dir);
    expect(roadmap).toMatchObject({ code: 0, stderr: "" });
    expect(roadmap.stdout).toMatch(/1\.\s+slice-001\s+ready\s+unassigned\s+base/u);
    expect(roadmap.stdout).toMatch(/2\.\s+slice-002\s+blocked by slice-001/u);
    expect((await dalbo(["next"], false, dir)).stdout).toMatch(/slice-001\s+ready/u);
    const report = await dalbo(["report", "roadmap", "--json"], false, dir);
    expect(JSON.parse(report.stdout)).toMatchObject({
      report: "roadmap",
      repo: "dalbo-itest",
      data: { next: "slice-001", counts: { open: 2, ready: 1, blocked: 1 } },
    });
  });

  it("refuses a belief without a profile, then keeps it once there is one", async () => {
    const dir = await workspace();
    const run = (...args: readonly string[]) =>
      dalbo([...args, "--author", "clanker-t"], false, dir);
    const belief = ["belief", "set", "focus", "--statement", "tests", "--confidence", "assumed"];
    const refused = await run(...belief);
    expect(refused.code).toBe(2);
    expect(refused.stdout).toMatch(/^dalbo: PROFILE_REQUIRED: clanker-t has no profile/u);
    expect((await run("profile", "set", "--purpose", "tests dalbo")).code).toBe(0);
    expect((await run(...belief)).code).toBe(0);
    const beliefs = await dalbo(["beliefs"], false, dir);
    expect(beliefs.stdout).toContain("# clanker-t\ntests dalbo");
    expect(beliefs.stdout).toContain("- tests *(assumed, ");
  });
});
