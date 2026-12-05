import { basename } from "node:path";
import type {
  Context,
  Files,
  Git,
  ProcessOutput,
  Processes,
  ChangedFile,
} from "../../src/adapters/ports.ts";
import { type FakeFacts, fakeFacts } from "./fakeFacts.ts";
import { type FakeRepo, fakeRepo, mergeGitOver } from "./fakeRepo.ts";

/** A process call the fake saw, by the tool's file name (`tsc`, not its full path). */
export interface ProcessCall {
  readonly tool: string;
  readonly args: readonly string[];
  readonly cwd: string;
}

/** Decides what a scripted tool prints; the default answers every call with exit 0 and no output. */
export type ProcessScript = (call: ProcessCall) => ProcessOutput;

export const ok = (stdout = ""): ProcessOutput => ({ code: 0, stdout, stderr: "" });
export const exitWith = (code: number, stdout = "", stderr = ""): ProcessOutput => ({
  code,
  stdout,
  stderr,
});

export interface FakeGitState {
  readonly rootCommit: string;
  readonly head: string;
  readonly topLevel: string;
  readonly linkedWorktree: boolean;
  readonly hooksPath: string | undefined;
  /** Each path's last commit; the test keeps the map, to move one. */
  readonly lastCommits: ReadonlyMap<string, string>;
  /** The files changed between two commits, by `base...head`. */
  readonly diffs: ReadonlyMap<string, readonly ChangedFile[]>;
}

export interface Fake {
  readonly ctx: Context;
  readonly files: Map<string, string>;
  readonly calls: ProcessCall[];
  readonly streamed: ProcessCall[];
  readonly printed: string[];
  readonly hooksPaths: string[];
  /** Symbolic links made, by path: their targets. */
  readonly links: Map<string, string>;
  /** Each sleep asked for, in ms. */
  readonly slept: number[];
  readonly repo: FakeRepo;
  readonly facts: FakeFacts;
}

export interface FakeOptions {
  /** The repo candidate and land work on; a fresh `fakeRepo()` when left out. */
  readonly repo?: FakeRepo;
  readonly files?: Readonly<Record<string, string>>;
  readonly script?: ProcessScript;
  readonly streamCode?: number;
  /** Decides each streamed process's exit code, over `streamCode`. */
  readonly stream?: (call: ProcessCall) => number;
  /** The process ids running on this machine. */
  readonly alive?: readonly number[];
  /** Files a streamed `moon run` writes, as moon writes its run report. */
  readonly moonWrites?: Readonly<Record<string, string>>;
  /** Files any streamed process writes, by the call: `dalbo all` in a merge worktree, say. */
  readonly streamWrites?: (call: ProcessCall) => Readonly<Record<string, string>>;
  readonly git?: Partial<FakeGitState>;
  readonly ci?: boolean;
  readonly historyDir?: string;
  readonly storeDir?: string;
  readonly testStoreDir?: string;
  /** Called on each sleep with how long it asked for: to write a message while `wait` waits. */
  readonly onSleep?: (ms: number) => Promise<void>;
  /** Successive clock readings; the last repeats. */
  readonly clock?: readonly number[];
}

const DEFAULT_GIT: FakeGitState = {
  rootCommit: "0123456789abcdef0123",
  head: "abc1234",
  topLevel: "/repo",
  linkedWorktree: false,
  hooksPath: undefined,
  lastCommits: new Map(),
  diffs: new Map(),
};

/** Git answering from fixed state and an in-memory repo, recording the hooks paths it's given. */
const fakeGit = (state: FakeGitState, hooksPaths: string[], repo: FakeRepo): Git => ({
  ...mergeGitOver(repo),
  rootCommit: () => Promise.resolve(state.rootCommit),
  head: () => Promise.resolve(state.head),
  lastCommitOf: (_cwd, path) => Promise.resolve(state.lastCommits.get(path)),
  changedFiles: (_cwd, base, head) => Promise.resolve(state.diffs.get(`${base}...${head}`) ?? []),
  topLevel: () => Promise.resolve(state.topLevel),
  isLinkedWorktree: () => Promise.resolve(state.linkedWorktree),
  hooksPath: () => Promise.resolve(hooksPaths.at(-1) ?? state.hooksPath),
  setHooksPath: (_cwd, path) => {
    hooksPaths.push(path);
    return Promise.resolve();
  },
});

/** A filesystem held in a map of path → text; a folder exists when it holds a file or a worktree. */
const filesOver = (
  files: Map<string, string>,
  repo: FakeRepo,
  links: Map<string, string>,
): Files => ({
  readText: (path) => {
    const text = files.get(path);
    return text === undefined
      ? Promise.reject(new Error(`ENOENT: ${path}`))
      : Promise.resolve(text);
  },
  writeText: (path, text) => {
    files.set(path, text);
    return Promise.resolve();
  },
  appendText: (path, text) => {
    files.set(path, `${files.get(path) ?? ""}${text}`);
    return Promise.resolve();
  },
  remove: (path) => {
    files.delete(path);
    return Promise.resolve();
  },
  link: (target, path) => {
    links.set(path, target);
    return Promise.resolve();
  },
  exists: (path) =>
    Promise.resolve(
      files.has(path) ||
        links.has(path) ||
        repo.worktrees.has(path) ||
        [...files.keys()].some((file) => file.startsWith(`${path}/`)),
    ),
});

/** Processes answering from the script, recording each call; a streamed `moon run` writes its files. */
const processesOver = (
  options: FakeOptions,
  script: ProcessScript,
  calls: ProcessCall[],
  streamed: ProcessCall[],
  files: Map<string, string>,
): Processes => ({
  run: (command, args, cwd) => {
    const call: ProcessCall = { tool: basename(command), args, cwd };
    calls.push(call);
    return Promise.resolve(script(call));
  },
  isAlive: (pid) => (options.alive ?? []).includes(pid),
  stream: (command, args, cwd) => {
    const call: ProcessCall = { tool: basename(command), args, cwd };
    streamed.push(call);
    const moonRuns = call.tool === "moon" && args[0] === "run";
    const writes = {
      ...(moonRuns ? options.moonWrites : {}),
      ...options.streamWrites?.(call),
    };
    for (const [path, text] of Object.entries(writes)) {
      files.set(path, text);
    }
    return Promise.resolve(options.stream?.(call) ?? options.streamCode ?? 0);
  },
});

export const fakeContext = (options: FakeOptions = {}): Fake => {
  const files = new Map(Object.entries(options.files ?? {}));
  const calls: ProcessCall[] = [];
  const streamed: ProcessCall[] = [];
  const printed: string[] = [];
  const hooksPaths: string[] = [];
  const links = new Map<string, string>();
  const slept: number[] = [];
  const script = options.script ?? ((): ProcessOutput => ok());
  const clock = [...(options.clock ?? [0])];
  const repo = options.repo ?? fakeRepo();
  const facts = fakeFacts();
  const ctx: Context = {
    processes: processesOver(options, script, calls, streamed, files),
    files: filesOver(files, repo, links),
    git: fakeGit({ ...DEFAULT_GIT, ...options.git }, hooksPaths, repo),
    facts: facts.facts,
    now: () => (clock.length > 1 ? (clock.shift() ?? 0) : (clock[0] ?? 0)),
    sleep: (ms) => {
      slept.push(ms);
      return options.onSleep?.(ms) ?? Promise.resolve();
    },
    env: {
      ci: options.ci ?? false,
      home: "/home/me",
      machine: "box",
      pid: 4242,
      historyDir: options.historyDir,
      storeDir: options.storeDir,
      testStoreDir: options.testStoreDir,
    },
    print: (text) => {
      printed.push(text);
    },
  };
  return { ctx, files, calls, streamed, printed, hooksPaths, links, slept, repo, facts };
};

/** A workspace at /repo with one package, packages/p, whose package.json is `manifest`. */
export const workspaceFiles = (manifest?: unknown): Record<string, string> => ({
  "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "/repo/packages/p/package.json": JSON.stringify(manifest ?? { name: "@x/p" }),
});
