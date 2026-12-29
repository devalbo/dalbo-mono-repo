import type { ContextChecksNow } from "#src/pages/views/checks/checks.contract.ts";
import type { RunningDalbo } from "#src/workspace/shipped/build.contract.ts";
import type { TerminalWidth } from "#src/pages/views/view.contract.ts";
import type { OwnFolder } from "#src/workspace/shipped/ownFolders.ts";
import type { ContextCheckpoints } from "#src/commits/checkpoint.contract.ts";
import type { ContextChecks } from "#src/commands/check/checkPorts.ts";
import type { ContextMerges } from "#src/commits/conflicts.contract.ts";
import type {
  ContextAsCommand,
  ContextLockTimes,
} from "#src/recording/usage/lockTimings.contract.ts";
import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import type {
  RunId,
  ExitCode,
  SliceState,
  FilePath,
  Pid,
  Running,
  StoreFolder,
  Timestamp,
} from "dalbo-facts";
import type { Recording } from "./recordingPorts.ts";
import type { Message, MessageFormatOptions } from "@optique/core/message";
import type { NodeVersion } from "#src/commands/nodeVersion.ts";
import type { Facts } from "./folderPorts.ts";
import type { Files } from "./filesPort.ts";
import type { ContextTrouble } from "#src/recording/trouble/watch/troublePorts.ts";
import type {
  AddedFile,
  Branches,
  BranchStart,
  Depths,
  GivenVariables,
  History,
  SliceStartAsked,
  StartLooks,
  WorkingFolder,
} from "dalbo-version-control";

/**
 * Everything dalbo touches outside itself, passed in as context so commands run in unit tests with
 * fakes (tests/helpers/fakeContext.ts). Cut to what the commands need: the working copy's ports have
 * the rest (streaming, the merge's git, the history), for the slices that bring back what uses them.
 */

/** A variable's value as the environment gives it, not yet read as what it names. */
export const envValueSchema = defaultBranded("EnvValue", z.string().min(1)).schema();
export type EnvValue = Inferred<typeof envValueSchema>;

/** A program to run: a name on the PATH (`git`), or a path to one. */
export const toolSchema = defaultBranded("Tool", z.string().min(1)).schema();
export type Tool = Inferred<typeof toolSchema>;

/** One argument to a program, as it gets it. */
export const toolArgSchema = defaultBranded("ToolArg", z.string()).schema();
export type ToolArg = Inferred<typeof toolArgSchema>;

/** What a program is given on stdin. */
export const toolInputSchema = defaultBranded("ToolInput", z.string()).schema();
export type ToolInput = Inferred<typeof toolInputSchema>;

/** What a program printed, on stdout or stderr. */
export const toolOutputSchema = defaultBranded("ToolOutput", z.string()).schema();
export type ToolOutput = Inferred<typeof toolOutputSchema>;

export interface ProcessOutput {
  readonly code: ExitCode;
  readonly stdout: ToolOutput;
  readonly stderr: ToolOutput;
}

export interface Processes {
  /** Runs to completion, given `input` on stdin (none when null), and hands back what it printed. */
  readonly run: (
    tool: Tool,
    args: readonly ToolArg[],
    cwd: FilePath,
    input?: ToolInput | null,
    given?: GivenVariables,
  ) => Promise<ProcessOutput>;
  /** `run`, of words somebody typed, by `dalbo cmd`: timed by the program's name alone, since its next word is theirs (slice-033d, Design 4). Left out where nothing's timed. */
  readonly runAsTyped?: Processes["run"];
  /** This run's own process (slice-012b, Design 6: a drain's file is named for it). */
  readonly pid: Pid;
  /** Whether a process is still running: a drain whose run is gone is taken in by the next. */
  readonly running: Running;
}

export type { AddedFile, BranchStart, Files, SliceStartAsked };

/**
 * Whether dalbo's own code is released (slice-003a2c, Design 4): its commit on the first-parent line
 * of its checkout's `main`, nothing uncommitted in any folder of its own; not, by its commit or by its changes, the
 * first folder that has them named; or in
 * no checkout, a package installed, which is released.
 */
export type Landed =
  | { readonly is: "landed" }
  | { readonly is: "not-a-checkout" }
  | { readonly is: "not-landed"; readonly why: "commit" }
  | { readonly is: "not-landed"; readonly why: "changes"; readonly folder: OwnFolder };

/** Which dalbo this is, and whether it's released: its own to say, made of what version control and its files answer. */
export interface Itself {
  /** Whether the dalbo whose code is at `folder` is released (Design 4); a throw when git fails. */
  readonly landed: (folder: FilePath) => Promise<Landed>;
  /** Which dalbo the code at `folder` is, a build or the source, read from files, no process run (slice-013a, 16; slice-045b). */
  readonly running: (folder: FilePath) => Promise<RunningDalbo>;
}

/**
 * Version control as dalbo asks it, each of its interfaces by its own name, so that whoever asks takes only what it needs (slice-066).
 * Nothing here says which system it is, and nothing may be decided by it: `RepoIdentity`'s name is only to be shown or kept.
 */
export interface ContextVersions {
  readonly workingFolder: WorkingFolder;
  readonly history: History;
  readonly depths: Pick<Depths, "hashOf">;
  readonly branches: Branches;
  readonly startLooks: StartLooks;
}

export type { Facts, JsonChoice } from "./folderPorts.ts";

export interface Environment {
  readonly home: FilePath;
  /** Where dalbo's own code is, its package's folder: asked whether it's released (Design 4). */
  readonly dalboFolder: FilePath;
  /** `DALBO_STORE_DIR`: where the stores live instead (a shared folder, or validation's own). */
  readonly storeDir: StoreFolder | null;
  /**
   * `TEST_DALBO_STORE_DIR`: the store folder itself, for tests of the real binary, git never asked.
   * With it, `TEST_DALBO_NOW`, `testNow`: `now`'s time (slice-003a3, Design 11). Tests only.
   */
  readonly testStoreDir: StoreFolder | null;
  readonly testNow: Timestamp | null;
  /** The Node running dalbo, as `26.14.0`: refused when older than the repo's `.nvmrc`. */
  readonly node: NodeVersion;
  /**
   * `DALBO_AUTHOR`: who this shell's commands run as, set once per shell (slice-002a2, Design 2);
   * `--author` overrides it. Read as an agent when a command needs one, so a bad value is refused.
   */
  readonly author: EnvValue | null;
  /** `DALBO_STORE`: the store the commands open, `parity` unless set; for tests and diagnosis. */
  readonly store: EnvValue | null;
  /** `DALBO_MACHINE`: the machine's name, as a person chose it, for what's kept of a run. */
  readonly machine: EnvValue | null;
  /**
   * `DALBO_CLANKER`: the clanker this session is, as devalbo started it (`DALBO_CLANKER=cl-vk7
   * claude`); what `--self` resolves to (slice-012d, the contract's answer 16).
   */
  readonly clanker: EnvValue | null;
}

/**
 * What some of dalbo's words are, for how a terminal shows them (slice-002a1's plan, Design 3): a
 * slice's id; words a person wrote (a name, a note); dalbo saying what's wrong; a command for the
 * maintainer; in a message, a value found or an option named; a state.
 */
export type Style = "id" | "free" | "trouble" | "command" | "value" | "option" | SliceState;

/** Words styled as `style` says, where the output shows styles; as they are where it doesn't. */
export type Paint = (style: Style, words: ShownWords) => ShownWords;

/** How a message is said: after `initialWidth` columns of its first line, as Optique counts them, all of it styled as `within`. */
export interface SayOptions extends Pick<MessageFormatOptions, "initialWidth"> {
  /** Columns its lines after the first are indented by, so they're wrapped that much shorter. */
  readonly margin?: MessageFormatOptions["initialWidth"];
  readonly within?: Style | null;
}

/**
 * An Optique message as words for where they go (slice-002a1's plan, Design 13): its values,
 * options and commands styled and wrapped to the width on a terminal; plain elsewhere.
 */
export type Say = (message: Message, options?: SayOptions) => ShownWords;

/** dalbo's own timings (slice-002a1's plan, Design 1): what they say once a command is done. */
export interface Timings {
  /** Each part timed, and the whole; null when timings weren't asked for. */
  readonly report: () => ShownWords | null;
}

/** One answer a question offers, and how it's said. */
export interface Choice<T> {
  readonly value: T;
  readonly words: ShownWords;
}

/** What a person typed to a question, trimmed, not yet read as what it names. */
export const answerSchema = defaultBranded("Answer", z.string().min(1)).schema();
export type Answer = Inferred<typeof answerSchema>;

/** Questions for the person running dalbo, only in a terminal (slice-003a2c, choice 11). */
export interface Ask {
  /** Whether there's someone to ask: stdin and stderr both a terminal. */
  readonly inTerminal: boolean;
  /** Asks `question`, the choices numbered, until one is picked. */
  readonly choose: <const T>(question: ShownWords, choices: readonly Choice<T>[]) => Promise<T>;
  /** Asks `question`, its answer typed, until something is (slice-003a3, chosen 6). */
  readonly text: (question: ShownWords) => Promise<Answer>;
}

export interface Context
  extends
    ContextLockTimes,
    ContextAsCommand,
    ContextChecks,
    ContextChecksNow,
    ContextCheckpoints,
    ContextMerges,
    ContextVersions,
    ContextTrouble {
  readonly processes: Processes;
  readonly files: Files;
  readonly itself: Itself;
  readonly facts: Facts;
  /** The wall clock, as `Date.now` gives it: for the times dalbo writes. */
  readonly now: typeof Date.now;
  readonly env: Environment;
  /** Where dalbo's own words go (the terminal, or a test's buffer). */
  readonly print: (words: ShownWords) => void;
  /** Where a refusal goes when it comes with output of its own: stderr (Design 21). */
  readonly printError: (words: ShownWords) => void;
  /** dalbo's words styled for where they go: colored on a terminal, plain elsewhere. */
  readonly paint: Paint;
  /** How many columns the terminal has; null where it isn't one (slice-039's grid). */
  readonly terminalAcross: TerminalWidth | null;
  /** A message said for where it goes, in the same styles as `paint`. */
  readonly say: Say;
  /** A message said for stderr: colored and wrapped as stderr's own terminal wants, not stdout's. */
  readonly sayError: Say;
  /** dalbo's own timings, taken when `DALBO_TIMINGS` is set. */
  readonly timings: Timings;
  readonly ask: Ask;
  /** The command's run, being recorded (slice-013a): there while a declared command runs. */
  readonly recording?: Recording;
  /** The block a command runs in, as a line of `dalbo cmd`: its rows' `inRunId` (Design 11). */
  readonly inRun?: RunId;
}
