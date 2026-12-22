import type { ContextCheckpoints } from "../commits/checkpoint.contract.ts";
import type { ContextLockTimes } from "../recording/usage/lockTimings.contract.ts";
import { defaultBranded } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { RunId } from "../facts/kinds/brands.ts";
import type { Recording } from "./recordingPorts.ts";
import type {
  Blob,
  BranchName,
  Commit,
  PlanPath,
  SliceId,
  SliceState,
} from "../facts/sliceSchema.ts";
import type { Message } from "@optique/core/message";
import type { NodeVersion } from "../commands/nodeVersion.ts";
import type { StoreFolder } from "../facts/storeWhere.ts";
import type { Facts } from "./folderPorts.ts";
import type { Files } from "./filesPort.ts";

/**
 * Everything dalbo touches outside itself, passed in as context so commands run in unit tests with
 * fakes (tests/helpers/fakeContext.ts). Cut to what the commands need: the working copy's ports have
 * the rest (streaming, the merge's git, the history), for the slices that bring back what uses them.
 */

/** A path on this machine, to a file or a folder. */
export const filePathSchema = defaultBranded("FilePath", z.string().min(1)).schema();
export type FilePath = Inferred<typeof filePathSchema>;

/** A variable's value as the environment gives it, not yet read as what it names. */
export const envValueSchema = defaultBranded("EnvValue", z.string().min(1)).schema();
export type EnvValue = Inferred<typeof envValueSchema>;

/** What a file holds, as text. */
export const fileTextSchema = defaultBranded("FileText", z.string()).schema();
export type FileText = Inferred<typeof fileTextSchema>;

/** A program to run: a name on the PATH (`git`), or a path to one. */
export const toolSchema = defaultBranded("Tool", z.string().min(1)).schema();

/** A process's id, as the system gives it. */
export const pidSchema = defaultBranded("Pid", z.int().min(1)).schema();
export type Pid = Inferred<typeof pidSchema>;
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
  readonly code: number;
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
  ) => Promise<ProcessOutput>;
  /** This run's own process (slice-012b, Design 6: a drain's file is named for it). */
  readonly pid: Pid;
  /** Whether a process is still running: a drain whose run is gone is taken in by the next. */
  readonly running: (pid: Pid) => Promise<boolean>;
}

export type { Files };

/**
 * Whether dalbo's own code is released (slice-003a2c, Design 4): its commit on the first-parent line
 * of its checkout's `main`, nothing under it uncommitted; not, by its commit or by its changes; or in
 * no checkout, a package installed, which is released.
 */
export type Landed =
  | { readonly is: "landed" }
  | { readonly is: "not-a-checkout" }
  | { readonly is: "not-landed"; readonly why: "commit" | "changes" };

/** A file the first commit of a slice's branch added: its path in the repo, and its contents' hash. */
export interface AddedFile {
  readonly path: PlanPath;
  readonly blob: Blob;
}

/**
 * What a slice's branch began with, as `Code` finds it, against the branch it started on (`main`,
 * or its parent's): not there; there, with nothing of its own yet; or its first commit, that
 * commit's parent (where the branch started, R16) and the files it added. `onto-missing` when the
 * branch it started on isn't there, so there's nothing to tell its first commit by.
 */
export type BranchStart =
  | { readonly kind: "missing" }
  | { readonly kind: "onto-missing" }
  | { readonly kind: "empty" }
  | {
      readonly kind: "began";
      readonly commit: Commit;
      readonly parent: Commit;
      readonly added: readonly AddedFile[];
    };

/**
 * What `startSlice` is asked for: a slice's branch, with one commit adding its plan; or, for a
 * purpose subslice, which has none, the branch alone (slice-003a2a, Design 6).
 */
export interface SliceStartAsked {
  readonly slice: SliceId;
  readonly branch: BranchName;
  /** The commit the branch starts on. */
  readonly onto: Commit;
  /** The plan's path in the repo: written into the working copy already, to be committed; or none. */
  readonly planPath: PlanPath | null;
  /**
   * Whether the branch is there already, with no commit of its own: then it's switched to, not
   * made (cl-rp1's finding 2 on slice-002a: `git switch -c` refuses a branch that's there).
   */
  readonly made: boolean;
}

/**
 * Where the code is kept, as dalbo asks of it (slice-002's plan, Design §2; devalbo, 2026-12-06:
 * "there should be an interface at a higher level that maps to these commands, but the interface
 * should be WAY more intent based, and git just happens to be the store where it resolves... dalbo
 * should really only use the interface"). Each method says what's wanted; an adapter resolves it
 * (git.ts, in git). Nothing outside an adapter knows it's git. `cwd` is where the command runs.
 */
export interface Code {
  /** The repo's first commit: the same in every clone and worktree, so it names the repo. */
  readonly repoIdentity: (cwd: FilePath) => Promise<Commit>;
  /** The repo's folder, its top level. */
  readonly repoRoot: (cwd: FilePath) => Promise<FilePath>;
  /** The commit checked out where `cwd` is: a block's run's `atCommit` (slice-013a). */
  readonly head: (cwd: FilePath) => Promise<Commit>;
  /** The commit new work on `onto` starts on: that branch's head; null when it isn't there. */
  readonly whereWorkStarts: (cwd: FilePath, onto: BranchName) => Promise<Commit | null>;
  /** What `branch` began with, against `onto`, the branch it started on. */
  readonly sliceStart: (
    cwd: FilePath,
    branch: BranchName,
    onto: BranchName,
  ) => Promise<BranchStart>;
  /** Whether `branch` holds a file at `path`: a merged part's plan, on the branch it's merged into. */
  readonly holds: (cwd: FilePath, branch: BranchName, path: PlanPath) => Promise<boolean>;
  /** The hash `text` would have, committed; nothing is written. */
  readonly hashOf: (cwd: FilePath, text: FileText) => Promise<Blob>;
  /**
   * A slice's branch, with one commit adding its plan. For now the maintainer makes it: the
   * implementer prints the commands for them (devalbo, 2026-12-06: "actually, the Code interface
   * should print the commands, then they'll be there for you to harvest and give to me").
   */
  readonly startSlice: (cwd: FilePath, asked: SliceStartAsked) => Promise<void>;
  /** Whether the working tree has changes not committed. */
  readonly hasUncommitted: (cwd: FilePath) => Promise<boolean>;
  /** Whether the dalbo whose code is at `folder` is released (Design 4); a throw when git fails. */
  readonly landed: (folder: FilePath) => Promise<Landed>;
  /**
   * The commit dalbo's code at `folder` is checked out at, read from its checkout's files, no
   * process run (slice-013a, chosen 16); null in no checkout, a package installed.
   */
  readonly dalboCommit: (folder: FilePath) => Promise<Commit | null>;
  /** Every file under `folder` at `commit`, by path in byte order, nothing checked out (slice-012f, answer 8). */
  readonly filesAt: (
    cwd: FilePath,
    commit: Commit,
    folder: FilePath,
  ) => Promise<readonly CommittedFile[]>;
}

/** A file as it stands at a commit, its path the repo's (slice-012f, round 5, 18). */
export interface CommittedFile {
  readonly path: FilePath;
  readonly text: FileText;
}

export type { Facts, StoreChoice } from "./folderPorts.ts";

export interface Environment {
  readonly home: FilePath;
  /** Where dalbo's own code is, its package's folder: asked whether it's released (Design 4). */
  readonly dalboFolder: FilePath;
  /** `DALBO_STORE_DIR`: where the stores live instead (a shared folder, or validation's own). */
  readonly storeDir: StoreFolder | null;
  /**
   * `TEST_DALBO_STORE_DIR`: the store folder itself, for tests of the real binary, git never asked.
   * With it, `TEST_DALBO_NOW`, `testNow`: `now`'s time in ms (slice-003a3, Design 11). Tests only.
   */
  readonly testStoreDir: StoreFolder | null;
  readonly testNow: number | null;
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

/** How a message is said: after `initialWidth` columns of its line, all of it styled as `within`. */
export interface SayOptions {
  /** Columns taken already on its first line. */
  readonly initialWidth?: number;
  /** Columns its lines after the first are indented by, so they're wrapped that much shorter. */
  readonly margin?: number;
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
export interface Choice<T extends string> {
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
  readonly choose: <T extends string>(
    question: ShownWords,
    choices: readonly Choice<T>[],
  ) => Promise<T>;
  /** Asks `question`, its answer typed, until something is (slice-003a3, chosen 6). */
  readonly text: (question: ShownWords) => Promise<Answer>;
}

export interface Context extends ContextLockTimes, ContextCheckpoints {
  readonly processes: Processes;
  readonly files: Files;
  /** Where the code is kept: git, through its adapter. */
  readonly code: Code;
  readonly facts: Facts;
  /** The wall clock, in milliseconds since 1970: for the times dalbo writes. */
  readonly now: () => number;
  readonly env: Environment;
  /** Where dalbo's own words go (the terminal, or a test's buffer). */
  readonly print: (words: ShownWords) => void;
  /** Where a refusal goes when it comes with output of its own: stderr (Design 21). */
  readonly printError: (words: ShownWords) => void;
  /** dalbo's words styled for where they go: colored on a terminal, plain elsewhere. */
  readonly paint: Paint;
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
