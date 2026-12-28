import { type ChildProcess, spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { stopwatch, tempFolder } from "dalbo-vitest-preset";
import { afterAll, beforeAll } from "vitest";
import {
  STORE_FILES,
  type FilePath,
  filePathSchema,
  type RelayAddress,
  relayAddressSchema,
  relayFolderSchema,
  type RunningRelay,
} from "dalbo-facts";
import {
  toolArgSchema,
  type ToolInput,
  toolInputSchema,
  type ToolOutput,
  toolOutputSchema,
} from "../../src/adapters/ports.ts";
import { startRelay } from "dalbo-store-evolu";
import { wsAt } from "dalbo-facts/shared-test";
import { noteCommand, ranBy } from "./scenarioOutput.ts";

/**
 * The real binary, `node bin/dalbo.ts`, as a child process, in a workspace of its own with
 * `TEST_DALBO_STORE_DIR` naming its store folder, so dalbo never asks git where its store is. What
 * the integration tests and the features' steps share.
 */

const binAt = (file: "dalbo.ts" | "scrubCheck.ts" | "pollHook.ts"): FilePath =>
  filePathSchema.parse(join(import.meta.dirname, "..", "..", "bin", file));

export const BIN = binAt("dalbo.ts");
/** The secrets scan's own (slice-024), which the features run too. */
export const SCRUB_CHECK = binAt("scrubCheck.ts");
/** The poll hook's (slice-012d, Design 7), which Claude Code runs with its input on stdin. */
export const POLL_HOOK = binAt("pollHook.ts");

/** A command's words, and the variables laid over its shell's, as whoever runs it writes them. */
type Args = Parameters<typeof noteCommand>[1];
type EnvLaid = Parameters<typeof noteCommand>[2];

/** What a run did: how it exited, and what reached stdout and stderr. */
export interface RealRun {
  readonly code: ChildProcess["exitCode"];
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

/** What would change a run by the shell it's in: a warning on stderr, or Node's compile cache, which dalbo turns on itself. */
const NOT_THE_SHELLS = new Set(["FORCE_COLOR", "NODE_COMPILE_CACHE", "NODE_DISABLE_COMPILE_CACHE"]);

/**
 * The running shell's environment, without `FORCE_COLOR`: beside the `NO_COLOR` a run sets, Node
 * warns on the child's stderr, so a test's result would depend on the shell it runs in (slice-002's
 * candidate, cl-ops1 msg 22). Nor what it says of Node's compile cache (slice-031c).
 */
const shellEnv = (): Readonly<NodeJS.ProcessEnv> =>
  Object.fromEntries(Object.entries(process.env).filter(([name]) => !NOT_THE_SHELLS.has(name)));

/**
 * Every spawn's time in this test file (slice-022a, Design 4): a stopwatch per file, as vitest loads
 * this module once a file; a file keeps them with `keepTimings` after its tests. Never asserted on.
 */
export const spawnTimings = stopwatch();

/** The name a spawn is timed by: dalbo's command, its first two words. */
const stepOf = (raw: Args) => `dalbo ${raw.slice(0, 2).join(" ")}`.trim();

/** Runs dalbo with `args` in `workspace`, its store in the workspace's `store`. */
export const dalbo = (workspace: FilePath, raw: Args, more: EnvLaid = {}): Promise<RealRun> =>
  spawnTimings.step(stepOf(raw), () => runUntimed(BIN, workspace, raw, more));

/** Runs a bin of another copy of the package, by its path (slice-031c), its stdin empty unless given: the poll hook reads it to its end. */
export const dalboAt = (
  bin: FilePath,
  workspace: FilePath,
  raw: Args,
  more: EnvLaid = {},
  input: ToolInput = toolInputSchema.parse(""),
): Promise<RealRun> =>
  spawnTimings.step(stepOf(raw), () => runUntimed(bin, workspace, raw, more, input));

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
export const scrubCheckIn = async (folder: FilePath, raw: Args): Promise<RealRun> => {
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
  input: unknown,
  more: EnvLaid = {},
): Promise<RealRun> =>
  spawnTimings.step("pollHook", () =>
    runUntimed(POLL_HOOK, workspace, [], more, toolInputSchema.parse(input)),
  );

/** What a bin run in `workspace` is given, `more` laid over it: nothing of the running shell's that says who, or which store. */
export const envIn = (workspace: FilePath, more: EnvLaid): Readonly<NodeJS.ProcessEnv> => ({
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
});

/** A bin run, not timed: what each run does; `input` its stdin, where it reads one. */
const runUntimed = async (
  bin: FilePath,
  workspace: FilePath,
  raw: Args,
  more: EnvLaid,
  input: ToolInput | null = null,
): Promise<RealRun> => {
  const args = raw.map((arg) => toolArgSchema.parse(arg));
  const noted = noteCommand(basename(bin, ".ts"), raw, more);
  const child = spawn(process.execPath, [bin, ...args], {
    cwd: workspace,
    env: envIn(workspace, more),
  });
  if (input !== null) child.stdin.end(input);
  child.stdout.on("data", (chunk: Buffer) => {
    noted.stdout += chunk.toString();
  });
  child.stderr.on("data", (chunk: Buffer) => {
    noted.stderr += chunk.toString();
  });
  const code = await new Promise<RealRun["code"]>((resolve) => {
    child.on("close", resolve);
  });
  noted.code = code;
  const stdout = toolOutputSchema.parse(noted.stdout);
  return ranBy({ code, stdout, stderr: toolOutputSchema.parse(noted.stderr) }, noted);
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
