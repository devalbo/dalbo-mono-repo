import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { stopwatch, tempFolder } from "dalbo-vitest-preset";
import { afterAll, beforeAll } from "vitest";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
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
} from "../../src/facts/relayAddress.ts";
import { startRelay } from "../../src/facts/evoluRelay.ts";
import { wsAt } from "./parts.ts";

/**
 * The real binary, `node bin/dalbo.ts`, as a child process, in a workspace of its own with
 * `TEST_DALBO_STORE_DIR` naming its store folder, so dalbo never asks git where its store is. What
 * the integration tests and the features' steps share.
 */

export const BIN = join(import.meta.dirname, "..", "..", "bin", "dalbo.ts");
/** The secrets scan's own (slice-024), which the features run too. */
export const SCRUB_CHECK = join(import.meta.dirname, "..", "..", "bin", "scrubCheck.ts");
/** The poll hook's (slice-012d, Design 7), which Claude Code runs with its input on stdin. */
export const POLL_HOOK = join(import.meta.dirname, "..", "..", "bin", "pollHook.ts");
/** slice-012f's migration script, run once a sitting by each author (its contract, answer 4); outside `dalbo help`. */
export const MIGRATE_BOXES = join(
  import.meta.dirname,
  "..",
  "..",
  "scripts",
  "migrate-boxes",
  "bin.ts",
);

/** What a run did: how it exited, and what reached stdout and stderr. */
export interface RealRun {
  readonly code: number | null;
  readonly stdout: ToolOutput;
  readonly stderr: ToolOutput;
}

/** A fresh folder that's no workspace. */
export const freshFolder = (): Promise<FilePath> =>
  Promise.resolve(filePathSchema.parse(tempFolder("dalbo-bin-")));

/** A workspace in a fresh folder: pnpm-workspace.yaml and a root package.json naming the repo. */
export const freshWorkspace = async (): Promise<FilePath> => {
  const folder = await freshFolder();
  await writeFile(join(folder, "pnpm-workspace.yaml"), "packages: []\n");
  await writeFile(join(folder, "package.json"), JSON.stringify({ name: "dalbo-mono-repo" }));
  return folder;
};

/** Where a workspace's store is. */
export const storeOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(workspace, "store"));

/**
 * The running shell's environment, without `FORCE_COLOR`: beside the `NO_COLOR` a run sets, Node
 * warns on the child's stderr, so a test's result would depend on the shell it runs in (slice-002's
 * candidate, cl-ops1 msg 22).
 */
const shellEnv = (): Readonly<Record<string, string | undefined>> =>
  Object.fromEntries(Object.entries(process.env).filter(([name]) => name !== "FORCE_COLOR"));

/**
 * Every spawn's time in this test file (slice-022a, Design 4): a stopwatch per file, as vitest loads
 * this module once a file; a file keeps them with `keepTimings` after its tests. Never asserted on.
 */
export const spawnTimings = stopwatch();

/** The name a spawn is timed by: dalbo's command, its first two words. */
const stepOf = (raw: readonly string[]): string => `dalbo ${raw.slice(0, 2).join(" ")}`.trim();

/** Runs dalbo with `args` in `workspace`, its store in the workspace's `store`. */
export const dalbo = (
  workspace: FilePath,
  raw: readonly string[],
  more: Readonly<Record<string, string>> = {},
): Promise<RealRun> => spawnTimings.step(stepOf(raw), () => runUntimed(BIN, workspace, raw, more));

/** Where a folder's stand-in `git` is, first on the `PATH` its check runs with. */
export const standInGit = (folder: FilePath): FilePath =>
  filePathSchema.parse(join(folder, "stand-in", "git"));

/** What the stand-in prints, NUL after each name; with no such file it fails, as git does. */
export const standInList = (folder: FilePath): FilePath =>
  filePathSchema.parse(join(folder, "stand-in", "listed"));

// The one thing the scan asks of git, word for word; asked anything else, it fails.
const STAND_IN = `#!/bin/sh
[ "$*" = "ls-files -z --cached --others --exclude-standard -- ." ] || exit 1
exec cat "$(dirname "$0")/listed"
`;

/**
 * Runs `bin/scrubCheck.ts` with `args` in `folder` (slice-024, A2): it opens no store, and what it
 * asks of git a stand-in answers, always there, so no test reaches real git.
 */
export const scrubCheckIn = async (folder: FilePath, raw: readonly string[]): Promise<RealRun> => {
  const git = standInGit(folder);
  await mkdir(dirname(git), { recursive: true });
  await writeFile(git, STAND_IN, { mode: 0o755 });
  const path = `${dirname(git)}:${process.env["PATH"] ?? ""}`;
  return spawnTimings.step("scrubCheck", () =>
    runUntimed(SCRUB_CHECK, folder, raw, { PATH: path }),
  );
};

/**
 * Runs the poll hook in `workspace` as Claude Code runs it, `input` its JSON on stdin (slice-012d,
 * cl-vk7's msg 229, 6: H2's runs by hand held as cases).
 */
export const pollHook = (
  workspace: FilePath,
  input: string,
  more: Readonly<Record<string, string>> = {},
): Promise<RealRun> =>
  spawnTimings.step("pollHook", () => runUntimed(POLL_HOOK, workspace, [], more, input));

/**
 * Runs slice-012f's migration script in `workspace` as `dalbo` runs dalbo: the store its `store`, under
 * `TEST_DALBO_STORE_DIR`, so the boxes are served from `<store>.code/<commit>/` and no git is asked (answer 8).
 */
export const migrateBoxes = (
  workspace: FilePath,
  raw: readonly string[],
  more: Readonly<Record<string, string>> = {},
): Promise<RealRun> =>
  spawnTimings.step("migrate boxes", () => runUntimed(MIGRATE_BOXES, workspace, raw, more));

/** A bin run, not timed: what each run does; `input` its stdin, where it reads one. */
const runUntimed = async (
  bin: string,
  workspace: FilePath,
  raw: readonly string[],
  more: Readonly<Record<string, string>>,
  input: string | null = null,
): Promise<RealRun> => {
  const args = raw.map((arg) => toolArgSchema.parse(arg));
  const child = spawn(process.execPath, [bin, ...args], {
    cwd: workspace,
    env: {
      ...shellEnv(),
      NO_COLOR: "1",
      DALBO_TIMINGS: "",
      TEST_DALBO_STORE_DIR: storeOf(workspace),
      // An Evolu store's wait for the tests' relay, long enough for a loaded machine (A17).
      TEST_DALBO_SYNC_WAIT_MS: "30000",
      // Not the running shell's: a test names its author, or has none (slice-002a2, Design 2).
      DALBO_AUTHOR: "",
      // Nor its clanker: a clanker's session sets it, and `--self` would read it (slice-012d).
      DALBO_CLANKER: "",
      DALBO_STORE: "",
      ...more,
    },
  });
  if (input !== null) child.stdin.end(input);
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

/**
 * A workspace whose store is set up by `dalbo init --store` (slice-003a2c): what every test that
 * opens a store does first, as every person does once.
 */
export const setUpWorkspace = async (
  store: "sqlite" | "evolu" | "parity" = "parity",
): Promise<FilePath> => setUpWorkspaceIn(await freshWorkspace(), store);

/** `workspace`'s store set up by `dalbo init --store`, refused if it isn't. */
export const setUpWorkspaceIn = async (
  workspace: FilePath,
  store: "sqlite" | "evolu" | "parity" = "parity",
): Promise<FilePath> => {
  const run = await dalbo(workspace, ["init", "--store", store, "--author", "devalbo"]);
  if (run.code !== 0) throw new Error(`init --store ${store} failed: ${run.stdout}${run.stderr}`);
  return workspace;
};

/** Nothing listens on port 9 (discard): the address before the relay has started. */
export const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/**
 * Serves a relay for the test file that calls this, so Evolu syncs with it rather than waiting for
 * one, and never meets a relay of the machine's own; gives the option that names it.
 */
export const relayForTests = (): (() => readonly ["--relay", RelayAddress]) => {
  const relay: { running?: RunningRelay } = {};
  beforeAll(async () => {
    relay.running = await startRelay(
      relayFolderSchema.parse(join(tempFolder("dalbo-bin-relay-"), STORE_FILES.relay)),
      0,
    );
  });
  afterAll(async () => {
    await relay.running?.stop();
  });
  return () => ["--relay", relay.running?.address ?? NO_RELAY];
};
