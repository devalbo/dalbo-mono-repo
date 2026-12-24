import {
  access,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { getCompileCacheDir } from "node:module";
import { dirname, join, resolve as absolute } from "node:path";
import { fileURLToPath } from "node:url";
import { BUILT, runningOver } from "#src/workspace/shipped/running.ts";
import { askOver } from "./ask.ts";
import { nodeProcesses } from "./node/processes.ts";
import { checkoutCommit } from "./node/checkout.ts";
import { compileCacheState } from "./node/compileCache.ts";
import { factsOver } from "./facts.ts";
import { parityOver } from "./parity.ts";
import { gitCodeByHand } from "./git.ts";
import { folderFilesAt } from "./node/committedFiles.ts";
import { colorWanted, paintFor, sayFor, widthWanted } from "./paint.ts";
import { NO_TIMINGS, type Timing, timingOn, withCompileCache } from "./timings.ts";
import { nodeVersionSchema } from "../commands/nodeVersion.ts";
import {
  type LockWait,
  lockWaitMsSchema,
  TEN_SECONDS,
  storeFolderSchema,
  type StoreFolder,
  timestampSchema,
  filePathSchema,
  fileTextSchema,
  type Timestamp,
  durationMsSchema,
  type DurationMs,
  realClock,
} from "dalbo-facts";
import {
  type Context,
  type Environment,
  type EnvValue,
  envValueSchema,
  type Files,
  type Processes,
} from "./ports.ts";
import { gitCheckpoints } from "../commits/checkpoint.ts";
import { bothLockTimes, gatheredLockTimes } from "../recording/usage/lockTimes.ts";

export { nodeProcesses } from "./node/processes.ts";

export const nodeFiles: Files = {
  readText: async (path) => fileTextSchema.parse(await readFile(path, "utf8")),
  readBytes: async (path) => new Uint8Array(await readFile(path)),
  exists: (path) =>
    access(path).then(
      () => true,
      () => false,
    ),
  writeText: async (path, text) => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text, "utf8");
  },
  writeBytes: async (path, bytes) => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes, { flag: "wx" });
  },
  realPath: (path) =>
    realpath(path).then(
      (real) => filePathSchema.parse(real),
      () => filePathSchema.parse(absolute(path)),
    ),
  rename: (from, to) => rename(from, to),
  remove: (path) => rm(path, { force: true }),
  list: (folder) =>
    readdir(folder).then(
      (names) => names.map((name) => filePathSchema.parse(join(folder, name))),
      () => [],
    ),
  isFolder: (path) =>
    stat(path).then(
      (found) => found.isDirectory(),
      () => false,
    ),
};

/** dalbo's package folder: two up from this file, in `src/adapters`. */
const DALBO_FOLDER = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/u, "");

/** The variables dalbo reads. */
type VarName =
  | "HOME"
  | "DALBO_STORE_DIR"
  | "TEST_DALBO_STORE_DIR"
  | "TEST_DALBO_NOW"
  | "TEST_DALBO_SYNC_WAIT_MS"
  | "TEST_DALBO_LOCK_WAIT_MS"
  | "NO_COLOR"
  | "DALBO_TIMINGS"
  | "DALBO_AUTHOR"
  | "DALBO_STORE"
  | "DALBO_MACHINE"
  | "DALBO_CLANKER";

/** A variable as dalbo takes it: unset and empty are both none. */
const setIn = (vars: Readonly<NodeJS.ProcessEnv>, name: VarName): EnvValue | null => {
  const value = vars[name];
  return value === undefined || value === "" ? null : envValueSchema.parse(value);
};

/**
 * `TEST_DALBO_NOW` as the time it names, read under `TEST_DALBO_STORE_DIR` alone (slice-003a3,
 * Design 11), so a test names a log's day; refused when it isn't a time to the millisecond.
 */
const testNowOf = (value: EnvValue | null): Timestamp | null => {
  if (value === null) return null;
  const read = timestampSchema.safeParse(value);
  if (!read.success)
    throw new Error(`dalbo: TEST_DALBO_NOW is not a time, as 2026-12-14T09:30:00.000Z: ${value}`);
  return read.data;
};

/**
 * `TEST_DALBO_SYNC_WAIT_MS`, how long an Evolu store waits for its relay, read under
 * `TEST_DALBO_STORE_DIR` alone (slice-022a, A17; devalbo: "Yes, test-only wait"), so a test run
 * under load isn't refused `RELAY_SLOW`; refused when it isn't a whole number of milliseconds.
 */
const syncWaitOf = (
  testStoreDir: StoreFolder | null,
  value: EnvValue | null,
): DurationMs | null => {
  if (testStoreDir === null || value === null) return null;
  if (!/^[1-9]\d{0,6}$/u.test(value))
    throw new Error(
      `dalbo: TEST_DALBO_SYNC_WAIT_MS is not a whole number of ms, as 30000: ${value}`,
    );
  return durationMsSchema.parse(Number(value));
};

/**
 * `TEST_DALBO_LOCK_WAIT_MS`, how long dalbo waits for a store's lock, read under
 * `TEST_DALBO_STORE_DIR` alone (slice-033, Design 1), so a test of a held lock takes a moment;
 * ten seconds without it; refused when it isn't a whole number of milliseconds.
 */
const lockWaitOf = (testStoreDir: StoreFolder | null, value: EnvValue | null): LockWait => {
  if (testStoreDir === null || value === null) return TEN_SECONDS;
  if (!/^\d{1,7}$/u.test(value))
    throw new Error(`dalbo: TEST_DALBO_LOCK_WAIT_MS is not a whole number of ms, as 200: ${value}`);
  const waitMs = lockWaitMsSchema.parse(Number(value));
  return { ms: () => waitMs };
};

/** The environment as dalbo reads it, from a process's variables, parsed at once. */
export const environmentFrom = (vars: Readonly<NodeJS.ProcessEnv>): Environment => {
  const home = setIn(vars, "HOME");
  if (home === null) {
    throw new Error("dalbo: HOME is not set");
  }
  const folder = (name: VarName) => {
    const value = setIn(vars, name);
    return value === null ? null : storeFolderSchema.parse(value);
  };
  const testStoreDir = folder("TEST_DALBO_STORE_DIR");
  return {
    home: filePathSchema.parse(home),
    dalboFolder: filePathSchema.parse(DALBO_FOLDER),
    storeDir: folder("DALBO_STORE_DIR"),
    testStoreDir,
    testNow: testStoreDir === null ? null : testNowOf(setIn(vars, "TEST_DALBO_NOW")),
    node: nodeVersionSchema.parse(process.versions.node),
    author: setIn(vars, "DALBO_AUTHOR"),
    store: setIn(vars, "DALBO_STORE"),
    machine: setIn(vars, "DALBO_MACHINE"),
    clanker: setIn(vars, "DALBO_CLANKER"),
  };
};

/** Where dalbo's own words go: the terminal. */
const print: Context["print"] = (words) => {
  process.stdout.write(`${words}\n`);
};

/** Where a refusal with output of its own goes: stderr, so the output can be kept apart. */
const printError: Context["printError"] = (words) => {
  process.stderr.write(`${words}\n`);
};

/** The processes, and git for a checkpoint, which runs by them. */
const ranBy = (processes: Processes): Pick<Context, "processes" | "checkpoints"> => ({
  processes,
  checkpoints: gitCheckpoints(processes),
});

/** stderr is its own terminal, or not one: stdout sent to a file leaves it a terminal. */
const sayOnStderr = (noColor: ReturnType<typeof setIn>): Context["sayError"] =>
  sayFor(
    colorWanted(process.stderr.isTTY, noColor),
    widthWanted(process.stderr.isTTY, process.stderr.columns),
  );

/** The timings taken, if any, and whether Node's compile cache was on (slice-031c). */
const timingsSaid = (timing: Timing | null): Context["timings"] =>
  withCompileCache(timing?.timings ?? NO_TIMINGS, compileCacheState(getCompileCacheDir()));

/**
 * dalbo on Node. `DALBO_TIMINGS` set (to anything) times each store and git command (Design 1);
 * `NO_COLOR` set, or output that isn't a terminal, keeps the words plain (Design 3).
 */
export const nodeContext = (vars: Readonly<NodeJS.ProcessEnv>): Context => {
  const colored = colorWanted(process.stdout.isTTY, setIn(vars, "NO_COLOR"));
  const paint = paintFor(colored);
  const say = sayFor(colored, widthWanted(process.stdout.isTTY, process.stdout.columns));
  const sayError = sayOnStderr(setIn(vars, "NO_COLOR"));
  const timing = setIn(vars, "DALBO_TIMINGS") === null ? null : timingOn(() => performance.now());
  const processes = timing === null ? nodeProcesses : timing.processes(nodeProcesses);
  const env = environmentFrom(vars);
  const syncWaitMs = syncWaitOf(env.testStoreDir, setIn(vars, "TEST_DALBO_SYNC_WAIT_MS"));
  // The run's own times always, and DALBO_TIMINGS' lines with them when it's set (slice-033a).
  const { times, take } = gatheredLockTimes();
  const facts = factsOver({
    stopper: process,
    said: (words) => {
      printError(sayError(words));
    },
    lockWait: lockWaitOf(env.testStoreDir, setIn(vars, "TEST_DALBO_LOCK_WAIT_MS")),
    clock: realClock,
    lockTimes: timing === null ? times : bothLockTimes(times, timing.lockTimes),
    running: processes.running,
    syncWaitMs,
  });
  return {
    lockTimes: { take },
    ...ranBy(processes),
    files: nodeFiles,
    code: {
      ...gitCodeByHand(processes, print, paint),
      // Under TEST_DALBO_STORE_DIR the source says no commit, so a row is the same whatever checkout a test runs in.
      running: runningOver(
        BUILT,
        nodeFiles.readText,
        env.testStoreDir === null ? checkoutCommit : () => Promise.resolve(null),
      ),
      // Under TEST_DALBO_STORE_DIR git is never asked: a commit's files are a folder beside the store (answer 8).
      ...(env.testStoreDir === null
        ? {}
        : { filesAt: folderFilesAt(nodeFiles, filePathSchema.parse(`${env.testStoreDir}.code`)) }),
    },
    facts: parityOver(timing === null ? facts : timing.facts(facts)),
    now: () => (env.testNow === null ? Date.now() : Date.parse(env.testNow)),
    env,
    print,
    printError,
    paint,
    say,
    sayError,
    terminalAcross: widthWanted(process.stdout.isTTY, process.stdout.columns),
    timings: timingsSaid(timing),
    ask: askOver(process.stdin, process.stderr),
  };
};
