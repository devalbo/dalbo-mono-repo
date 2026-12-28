import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * In `packages/environment/src/contract/` (slice-003f): what a program is given of the world it runs in, and the one
 * way to it. **No Node in it.** `packages/environment-node` does it on Node, and only where a program starts is that used: what it
 * gives is handed on, each function the part it needs. Files, other programs and git have interfaces of their own.
 */

/**
 * What a variable is to a check. `changes-results`: it's among a check's inputs, and a clean room gives it. `describes`: said and no more. `library-reads`: no code of
 * ours reads it, and a library prints or does otherwise by it, so a clean room sets it or takes it away.
 */
export const variableUseSchema = z.enum(["changes-results", "describes", "library-reads"]);
export type VariableUse = Inferred<typeof variableUseSchema>;

/** Every variable our programs read, or a library of theirs does. One that isn't here can't be asked for: it doesn't compile. */
export const variableNameSchema = z.enum([
  "AI_AGENT",
  "CI",
  "CLAUDECODE",
  "DALBO_AUTHOR",
  "DALBO_CHECK_FOR",
  "DALBO_CHECK_RUN",
  "DALBO_CLANKER",
  "DALBO_FEATURE_STORE",
  "DALBO_MACHINE",
  "DALBO_ONLY_LISTS_TESTS",
  /** Set by a run for what it starts: its process, and the workers it has. A suite inside it that lost this would wait for workers its own parent has. */
  "DALBO_RUN_HAS_WORKERS",
  "DALBO_SCENARIOS",
  "DALBO_SEED",
  "DALBO_STORE",
  "DALBO_STORE_DIR",
  "DALBO_TEST_RUN",
  "DALBO_TIMINGS",
  "HOME",
  "INIT_CWD",
  "NO_COLOR",
  "PATH",
  "TEST_DALBO_DIST_DIR",
  "TEST_DALBO_LOCK_WAIT_MS",
  "TEST_DALBO_NOW",
  "TEST_DALBO_STORE_DIR",
  "TEST_DALBO_SYNC_WAIT_MS",
  "TEST_DALBO_TROUBLE_MS",
  "TMPDIR",
  "VITEST_MAX_WORKERS",
]);
export type VariableName = Inferred<typeof variableNameSchema>;

/** What only a test, or a stress case, sets and reads: a list of its own, so no program can ask for one. Given by the package's entry for tests alone. */
export const testVariableNameSchema = z.enum([
  "DALBO_STRESS_AT_ONCE",
  "DALBO_STRESS_COMMIT",
  "DALBO_STRESS_FULL_AT_ONCE",
  "DALBO_STRESS_FULL_GATE",
  "DALBO_STRESS_GATE",
  "DALBO_STRESS_STORES",
  "PLANTED_ROOT",
  "STAND_IN_GIT",
  "TEST_KILLED_AT",
  "TEST_PAUSED_AT",
  "TEST_PAUSED_GO",
  "TEST_PAUSED_ON",
  "TEST_PAUSED_WHEN",
  "TEST_POLL_STAND_IN",
  "TEST_STEPS",
]);
export type TestVariableName = Inferred<typeof testVariableNameSchema>;

/** A variable's value as it's given, not yet read as what it names. */
export const variableValueSchema = defaultBranded("VariableValue", z.string()).schema();
export type VariableValue = Inferred<typeof variableValueSchema>;

/** What no code of ours reads, and a program we start may need: git, Node, pnpm, moon, Vitest or a shell. A new one is added here, in review, with what it's for in `VariableUses`. */
export const passedOnNameSchema = z.enum([
  "COLORTERM",
  "FORCE_COLOR",
  "GIT_EDITOR",
  "GIT_INDEX_FILE",
  "LANG",
  "LC_ALL",
  "LOGNAME",
  "NODE_COMPILE_CACHE",
  "NODE_DISABLE_COMPILE_CACHE",
  "NODE_OPTIONS",
  "PNPM_HOME",
  "SHELL",
  "SSH_AUTH_SOCK",
  "TERM",
  "TZ",
  "USER",
  "VITEST",
]);
export type PassedOnName = Inferred<typeof passedOnNameSchema>;

/** **Every variable there is, to us:** the three lists, and nothing else is read, handed on or given (devalbo, 2026-12-28: "a set of "expected" environment variables that we draw from rather than allow it to be open-ended"). */
export const expectedNameSchema = z.enum([
  ...variableNameSchema.options,
  ...testVariableNameSchema.options,
  ...passedOnNameSchema.options,
]);
export type ExpectedName = Inferred<typeof expectedNameSchema>;

/** The variables a program that's started is given: expected ones alone, and those that are set. */
export const handedOnSchema = z.partialRecord(expectedNameSchema, variableValueSchema);
export type HandedOn = Inferred<typeof handedOnSchema>;

/** The name of one that was set and that nobody expected, for saying so. Never its value. */
export const unexpectedNameSchema = defaultBranded("UnexpectedName", z.string().min(1)).schema();
export type UnexpectedName = Inferred<typeof unexpectedNameSchema>;

/** `dalbo-facts`' own, moved here with `Timestamp` and `Pid`: it takes the three from this package and goes on giving them by the same names. */
export const filePathSchema = defaultBranded("FilePath", z.string().min(1)).schema();
export type FilePath = Inferred<typeof filePathSchema>;

/** A moment by the clock on the wall, in UTC to the ms. */
export const timestampSchema = defaultBranded(
  "Timestamp",
  z.iso.datetime({ precision: 3 }),
).schema();
export type Timestamp = Inferred<typeof timestampSchema>;

/** Ms on a clock that only goes forward, from no moment in particular, parts of one too: for how long a thing took, by taking one from another. */
export const steadyMsSchema = counted("ms", z.number().min(0));
export type SteadyMs = Inferred<typeof steadyMsSchema>;

export const coresSchema = counted("cores", z.int().min(1));
export type Cores = Inferred<typeof coresSchema>;

/** How many programs want a core, over the last minute. */
export const loadSchema = counted("programs wanting a core", z.number().min(0));
export type Load = Inferred<typeof loadSchema>;

export const programArgSchema = defaultBranded("ProgramArg", z.string()).schema();
export type ProgramArg = Inferred<typeof programArgSchema>;

export const pidSchema = defaultBranded("Pid", z.int().min(1)).schema();
export type Pid = Inferred<typeof pidSchema>;

/** `other` for a system we've no case for. */
export const systemSchema = z.enum(["macos", "linux", "windows", "other"]);
export type System = Inferred<typeof systemSchema>;

export const runtimeVersionSchema = defaultBranded(
  "RuntimeVersion",
  z.string().regex(/^\d+\.\d+\.\d+/u),
).schema();
export type RuntimeVersion = Inferred<typeof runtimeVersionSchema>;

/** A language's tag, as `en-US`. */
export const languageSchema = defaultBranded("Language", z.string().min(2)).schema();
export type Language = Inferred<typeof languageSchema>;

/** A time zone's name, as `America/New_York`. */
export const timeZoneSchema = defaultBranded("TimeZone", z.string().min(1)).schema();
export type TimeZone = Inferred<typeof timeZoneSchema>;

export const columnsSchema = counted("columns of a terminal", z.int().min(1));
export type Columns = Inferred<typeof columnsSchema>;

export const newIdSchema = defaultBranded("NewId", z.uuid()).schema();
export type NewId = Inferred<typeof newIdSchema>;

export const byteCountSchema = counted("bytes", z.int().min(1).max(1024));
export type ByteCount = Inferred<typeof byteCountSchema>;

/** What a program that's started is given beside ours, or without. */
export interface HandedOnWith {
  readonly added?: HandedOn;
  readonly without?: readonly ExpectedName[];
}

/** As they were when the program started: one that's changed after isn't seen. Read once a process, however often it's asked for. */
export interface Variables {
  /** Null where it isn't set, or is set to nothing. */
  readonly read: (name: VariableName) => VariableValue | null;
  /**
   * The expected ones that this program was given, less `without` and with `added` over the rest: for another program it starts, in place of changing its own.
   * Never to be printed, kept or looked in: a secret may be in one. **In a test's environment** it's what the test gave and what's added, and nothing of this computer's.
   */
  readonly handOn: (how: HandedOnWith) => HandedOn;
  /** What was set, and is on no list, so is handed to nobody: names alone, for a report of trouble where a started program missed one. */
  readonly unexpected: () => readonly UnexpectedName[];
}

/** Where the program was started, once. There's no way here to change it. */
export interface WorkingFolder {
  readonly startedIn: FilePath;
}

export interface Computer {
  /** `HOME`, and null where it isn't set: never one the system looks up instead, so dalbo refuses to run as it does today. */
  readonly home: FilePath | null;
  readonly temporary: FilePath;
  /** Those this process may use, `availableParallelism`, and not all there are. */
  readonly cores: Cores;
  /** As it is when it's asked. */
  readonly load: () => Load;
  readonly system: System;
  /** What a compare or a number said in words goes by, where no language is named. */
  readonly language: Language;
  readonly timeZone: TimeZone;
}

export interface Program {
  /** What was typed after the program's own name. */
  readonly args: readonly ProgramArg[];
  readonly pid: Pid;
  readonly runtime: RuntimeVersion;
  /** The runtime's own file, for starting another by the same one. */
  readonly runtimeAt: FilePath;
}

/** Where the output goes. How wide is null where it isn't a terminal. */
export interface Terminal {
  readonly isOne: boolean;
  readonly columns: Columns | null;
}

/**
 * The time and the pause together: what waits asks the time, pauses and asks again, so a test's clock that stood still beside a real pause would wait for ever
 * (cl-rv1/923#1). A test's moves `steady` and `wall` on by each pause, takes none of the test's time, and gives everything else a turn first, as `setImmediate` does: else a loop that waits for a real file uses up its made-up minute before the file has had a chance.
 */
export interface Clock {
  readonly wall: () => Timestamp;
  readonly steady: () => SteadyMs;
  readonly pause: (ms: SteadyMs) => Promise<void>;
}

export interface Chance {
  readonly newId: () => NewId;
  readonly bytes: (count: ByteCount) => Uint8Array;
}

/** All of it, as a program's first function is given it. Below that, a function asks for the parts it uses, and never for this. */
export interface Environment {
  readonly variables: Variables;
  readonly folder: WorkingFolder;
  readonly computer: Computer;
  readonly program: Program;
  readonly terminal: Terminal;
  readonly clock: Clock;
  readonly chance: Chance;
}

/** What `packages/environment-node` exports, and all it does. Asked twice in a process, as by a `bin/` and a config it loads, it gives the same one. */
export type EnvironmentOnNode = () => Environment;

/** What a test says of its environment. A variable that isn't set is given as null, so it's said too. */
export interface Given {
  readonly variables?: Readonly<Partial<Record<VariableName, VariableValue | null>>>;
  readonly folder?: Partial<WorkingFolder>;
  readonly computer?: Partial<Computer>;
  readonly program?: Partial<Program>;
  readonly terminal?: Partial<Terminal>;
  readonly clock?: Partial<Clock>;
  readonly chance?: Partial<Chance>;
}

/**
 * For tests alone. **What's asked for and wasn't given fails the test,** naming it: it never reads the real one, nor says null. It throws there, and it's kept too, and the
 * test fails as it ends whatever caught the throw (cl-rv1/923#4).
 */
export type GivenEnvironment = (given: Given) => Environment;

/**
 * All that a started program has of this computer without its being said. **`HOME` isn't one:** given, a test's dalbo and its suites would reach the person's own `~/.dalbo`. Each test says a folder of its
 * own, and the few that need the real one, as moon and pnpm may, say so (cl-vk7/753).
 */
export const EVERY_START_HAS: readonly VariableName[] = z
  .array(variableNameSchema)
  .parse(["PATH", "TMPDIR"]);

/** What a real program that a test starts is told, over `EVERY_START_HAS`: any expected one, a library's too. */
export type SaidToProgram = HandedOn;
/**
 * For tests that start real programs, dalbo's scenarios among them: the one thing of this computer that a test may have. Never the shell with some taken out: **what nobody said isn't
 * set,** on every computer, so the program reads null and nothing throws (cl-vk7/749#1, cl-rv1/923#5).
 */
export type ForStartedProgram = (said: SaidToProgram) => HandedOn;

/** A test's own variable, read where a test's helper runs inside the program that was started, or in a test's worker. From the entry for tests alone; null where it isn't set, or is set to nothing. */
export type ReadTestVariable = (name: TestVariableName) => VariableValue | null;

/** What each variable is to a check. A name with no row doesn't compile. */
export type VariableUses = Readonly<Record<VariableName | PassedOnName, VariableUse>>;
