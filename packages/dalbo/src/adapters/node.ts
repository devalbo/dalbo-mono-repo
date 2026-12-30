import { fileURLToPath } from "node:url";
import { BUILT, runningOver } from "#src/workspace/shipped/running.ts";
import { askOver } from "./ask.ts";
import { lockWaitOf, syncWaitOf, testNowOf, troubleLimitOf } from "#src/adapters/node/testOnly.ts";
import { checksOutside } from "#src/adapters/node/kept/checksOutside.ts";
import { checksLook } from "#src/adapters/node/kept/checksLook.ts";
import { nodeFiles } from "#src/adapters/node/files.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { factsOver } from "./facts.ts";
import { parityOver } from "#src/adapters/opening/parity.ts";
import { gitAsked, gitBranchesBy } from "#src/adapters/git/git.ts";
import { folderFilesAt } from "#src/adapters/node/committedFiles.ts";
import { colorWanted, paintFor, sayFor, widthWanted } from "./paint.ts";
import { timedOn } from "#src/adapters/timings/timedOn.ts";
import { nodeVersionSchema } from "#src/commands/nodeVersion.ts";
import {
  type DurationMs,
  filePathSchema,
  type HolderNaming,
  realClock,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import { nodeKilledIn } from "#src/adapters/node/kept/killedLog.ts";
import { unfinishedNotes } from "#src/adapters/node/kept/unfinishedNotes.ts";
import { keepsNoLog, lookedFirst } from "#src/recording/trouble/killed/lookedFirst.ts";
import {
  type Context,
  type ContextVersions,
  type Environment,
  type EnvValue,
  envValueSchema,
  type Processes,
} from "./ports.ts";
import { printSteps } from "#src/commands/starting/printSteps.ts";
import { landedBy } from "#src/workspace/shipped/landed.ts";
import { commitByFiles } from "dalbo-version-control-git/node";
import { thisCommand } from "#src/adapters/node/thisCommand.ts";
import { dalboVersionOf } from "#src/recording/conditions.ts";
import { bothLockTimes, gatheredLockTimes } from "#src/recording/usage/lockTimes.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";

export { nodeProcesses };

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
  | "TEST_DALBO_TROUBLE_MS"
  | "NO_COLOR"
  | "DALBO_TIMINGS"
  | "DALBO_AUTHOR"
  | "DALBO_STORE"
  | "DALBO_MACHINE"
  | "DALBO_CLANKER"
  | "DALBO_CHECK_FOR"
  | "INIT_CWD";

/** A variable as dalbo takes it: unset and empty are both none. */
const setIn = (vars: Readonly<NodeJS.ProcessEnv>, name: VarName): EnvValue | null => {
  const value = vars[name];
  return value === undefined || value === "" ? null : envValueSchema.parse(value);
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

/** The processes, this computer's checks, and what `dalbo check` starts, by the shell it was typed in. */
const ranBy = (
  processes: Processes,
  env: Context["env"],
  vars: Readonly<NodeJS.ProcessEnv>,
): Pick<Context, "processes" | "checks" | "checksNow"> => ({
  checksNow: checksLook(gitAsked(processes).workingFolder, env),
  checks: checksOutside(process, {
    typedIn: setIn(vars, "INIT_CWD"),
    runFor: setIn(vars, "DALBO_CHECK_FOR"),
  }),
  processes,
});

/** stderr is its own terminal, or not one: stdout sent to a file leaves it a terminal. */
const sayOnStderr = (noColor: ReturnType<typeof setIn>): Context["sayError"] =>
  sayFor(
    colorWanted(process.stderr.isTTY, noColor),
    widthWanted(process.stderr.isTTY, process.stderr.columns),
  );

/** Which dalbo this is. Under TEST_DALBO_STORE_DIR the source says no commit, so a row is the same whatever checkout a test runs in. */
const runningIn = ({ testStoreDir }: Context["env"]): Context["itself"]["running"] =>
  runningOver(BUILT, nodeFiles.readText, (folder) =>
    testStoreDir === null ? commitByFiles(folder) : Promise.resolve(null),
  );

/** Version control, and which dalbo this is by it. Under TEST_DALBO_STORE_DIR git is never asked: a commit's files are a folder beside the store (answer 8). */
const versionsBy = ({
  processes,
  env,
  paint,
}: Pick<Context, "processes" | "env" | "paint">): ContextVersions &
  Pick<Context, "checkpoints" | "merges" | "itself"> => {
  const asked = gitAsked(processes);
  const { history } = asked;
  return {
    ...asked,
    history:
      env.testStoreDir === null
        ? history
        : {
            ...history,
            filesAt: folderFilesAt(nodeFiles, filePathSchema.parse(`${env.testStoreDir}.code`)),
          },
    branches: gitBranchesBy(processes, printSteps(print, paint)),
    itself: { running: runningIn(env), landed: landedBy(asked, nodeFiles) },
  };
};

const writesNotedIn = (folder: StoreFolder) => unfinishedNotes(folder, nodeFileOps);

/** The log of killed commands, and which dalbo this is; with a test's store none is kept but where it gives a limit, as with any report. */
const killedBy = (
  naming: HolderNaming,
  { itself, env }: Pick<Context, "itself" | "env">,
  limitMs: DurationMs | null,
): Pick<FactsTimed, "version" | "killedIn"> => {
  const version = () => dalboVersionOf({ itself, env });
  const { running } = nodeProcesses;
  const isKept = env.testStoreDir === null || limitMs !== null;
  return {
    version,
    killedIn: isKept
      ? nodeKilledIn({ naming, version, running, notesIn: writesNotedIn })
      : keepsNoLog,
  };
};

/** How long a store waits for a lock, and Evolu for its relay: dalbo's own, but where a test says. */
const waitsBy = (
  { testStoreDir }: Pick<Environment, "testStoreDir">,
  vars: Readonly<NodeJS.ProcessEnv>,
): Pick<FactsTimed, "lockWait" | "syncWaitMs"> => ({
  lockWait: lockWaitOf(testStoreDir, setIn(vars, "TEST_DALBO_LOCK_WAIT_MS")),
  syncWaitMs: syncWaitOf(testStoreDir, setIn(vars, "TEST_DALBO_SYNC_WAIT_MS")),
});

/**
 * dalbo on Node. `DALBO_TIMINGS` set (to anything) times each store and git command (Design 1);
 * `NO_COLOR` set, or output that isn't a terminal, keeps the words plain (Design 3).
 */
export const nodeContext = (vars: Readonly<NodeJS.ProcessEnv>): Context => {
  const colored = colorWanted(process.stdout.isTTY, setIn(vars, "NO_COLOR"));
  const paint = paintFor(colored);
  const say = sayFor(colored, widthWanted(process.stdout.isTTY, process.stdout.columns));
  const sayError = sayOnStderr(setIn(vars, "NO_COLOR"));
  const timing = timedOn(setIn(vars, "DALBO_TIMINGS"));
  const processes = timing.processes(nodeProcesses);
  const env = environmentFrom(vars);
  // Each taken always: the run's own times, DALBO_TIMINGS' lines, printed when it's set (slice-033a), and what a report's made from (slice-033d).
  const { times, take } = gatheredLockTimes();
  const { naming, asCommand } = thisCommand(processes, env);
  const limitMs = troubleLimitOf(setIn(vars, "TEST_DALBO_TROUBLE_MS"));
  const versions = versionsBy({ processes, env, paint });
  const killed = killedBy(naming, { itself: versions.itself, env }, limitMs);
  const watched = timing.watched(lookedFirst(naming, killed.killedIn), {
    inTest: env.testStoreDir !== null,
    limitMs,
  });
  const facts = factsOver({
    stopper: process,
    said: (words) => {
      printError(sayError(words));
    },
    ...waitsBy(env, vars),
    clock: realClock,
    lockTimes: bothLockTimes(times, bothLockTimes(timing.lockTimes, watched.times)),
    naming: watched.naming,
    running: processes.running,
    ...killed,
  });
  return {
    lockTimes: { take },
    asCommand,
    ...ranBy(processes, env, vars),
    files: nodeFiles,
    ...versions,
    facts: parityOver(timing.facts(facts)),
    now: () => (env.testNow === null ? Date.now() : Date.parse(env.testNow)),
    env,
    print,
    printError,
    paint,
    say,
    sayError,
    terminalAcross: widthWanted(process.stdout.isTTY, process.stdout.columns),
    timings: watched.said,
    ...watched.trouble,
    ask: askOver(process.stdin, process.stderr),
  };
};
