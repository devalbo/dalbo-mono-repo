import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import type { z } from "zod";
import type { toolArgSchema } from "#src/adapters/ports.ts";
import {
  byBytes,
  differing,
  goOnAt,
  hashOf,
  headOf,
  pausedAt,
  readState,
  type State,
  textAt,
  treeOf,
  writeState,
} from "./state.ts";

/**
 * A stand-in for git (slice-033b), run as `git` by what's under test, never real git: the contract's table of commands
 * word for word, each exit and what it prints as git's is, over an index kept in a file. Any other words fail, naming
 * them, and so does one of these run from anywhere but the repo's top. What it does was read against real git by hand
 * (the verification's H2).
 *
 * `node gitProcess.ts <its folder> <git's arguments>`
 */

/** A word git is given, or prints. */
type Word = z.input<typeof toolArgSchema>;

interface Answer {
  readonly code: NonNullable<typeof process.exitCode>;
  readonly stdout?: Word;
  readonly stderr?: Word;
  /** What it leaves; the state as it was, when it isn't there. */
  readonly state?: State;
}

const HOW_LONG_MS = 30_000;
const SUBJECT = "--message=";

const fatal = (words: Word): Answer => ({ code: 128, stderr: `fatal: ${words}\n` });

const locked = ({ top }: State): Answer =>
  fatal(
    `Unable to create '${join(top, ".git", "index.lock")}': File exists.\n\nAnother git process seems to be running in this repository`,
  );

/** Every file under the top, by its name from there. */
const filesIn = (top: Word): readonly Word[] =>
  readdirSync(top, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(top, join(entry.parentPath, entry.name)));

/** How one side differs from the one before it: `A`, `D`, `M`, or `.` for the same. */
const letter = (before: Word | null, now: Word | null): Word => {
  if (before === now) return ".";
  if (before === null) return "A";
  return now === null ? "D" : "M";
};

const NONE = "0".repeat(40);
const blob = (text: Word | null): Word => (text === null ? NONE : hashOf(text));
const mode = (text: Word | null): Word => (text === null ? "000000" : "100644");

/** `status --porcelain=v2 --branch -z`: what's tracked and differs, by name, then what's new. */
const status = (state: State): Answer => {
  const { top, index, branch } = state;
  const head = headOf(state);
  const tracked = byBytes(new Set([...Object.keys(head), ...Object.keys(index)])).flatMap(
    (name) => {
      const [was, staged, now] = [head[name] ?? null, index[name] ?? null, textAt(top, name)];
      // Taken out of the index, a file still there is a new one, listed below.
      const xy = `${letter(was, staged)}${staged === null ? "." : letter(staged, now)}`;
      if (xy === "..") return [];
      const modes = [mode(was), mode(staged), mode(staged === null ? null : now)].join(" ");
      return [`1 ${xy} N... ${modes} ${blob(was)} ${blob(staged)} ${name}`];
    },
  );
  const untracked = byBytes(filesIn(top).filter((name) => index[name] === undefined));
  const oid = state.commits.length === 0 ? "(initial)" : commitOf(state);
  return {
    code: 0,
    stdout: [
      `# branch.oid ${oid}`,
      `# branch.head ${branch ?? "(detached)"}`,
      ...tracked,
      ...untracked.map((name) => `? ${name}`),
    ]
      .map((entry) => `${entry}\0`)
      .join(""),
  };
};

/** The last commit's hash. */
const commitOf = (state: State): Word =>
  hashOf(state.commits.map(({ subject, files }) => `${treeOf(files)} ${subject}`).join("\n"));

/** `add` of the names on stdin: a folder's are all in it, a removed file goes, one that never was stops it all. */
const add = (state: State): Answer => {
  if (state.busy) return locked(state);
  const names = readFileSync(0, "utf8").split("\0").slice(0, -1);
  const index = { ...state.index };
  for (const name of names) {
    const under = (file: Word): boolean => file === name || file.startsWith(`${name}/`);
    const isFolder =
      existsSync(join(state.top, name)) && statSync(join(state.top, name)).isDirectory();
    const there = isFolder ? filesIn(state.top).filter((file) => under(file)) : [name];
    const files = new Set([...there, ...Object.keys(index).filter((file) => under(file))]);
    let met = false;
    for (const file of files) {
      const text = textAt(state.top, file);
      met ||= text !== null || index[file] !== undefined;
      if (text === null) delete index[file];
      else index[file] = text;
    }
    if (!met) return fatal(`pathspec '${name}' did not match any files`);
  }
  return { code: 0, state: { ...state, index } };
};

/** Waits for the test to do what it does between the staging and the commit; then the state as that left it. */
const afterPause = async (folder: Word, state: State): Promise<State> => {
  if (!state.pausing || state.last === "add") return state;
  writeState(folder, { ...state, pausing: false });
  writeFileSync(pausedAt(folder), "");
  const until = Date.now() + HOW_LONG_MS;
  while (!existsSync(goOnAt(folder))) {
    if (Date.now() > until) throw new Error("the test never let the commit go on");
    await sleep(5);
  }
  return readState(folder);
};

const writeTree = (state: State): Answer =>
  state.busy ? locked(state) : { code: 0, stdout: `${treeOf(state.index)}\n`, state };

const commit = (state: State, subject: Word): Answer => {
  if (state.busy) return locked(state);
  if (differing(headOf(state), state.index).length === 0 && !state.merging) {
    return { code: 1, stdout: "nothing to commit, working tree clean\n" };
  }
  if (state.hook !== null) return { code: 1, stderr: `${state.hook}\n` };
  const commits = [...state.commits, { subject, files: state.index }];
  return { code: 0, state: { ...state, commits, merging: false } };
};

const revParse = (state: State, words: Word): Answer | null => {
  if (words === "--show-toplevel") return { code: 0, stdout: `${state.top}\n` };
  if (words === "--quiet --verify MERGE_HEAD") {
    return state.merging ? { code: 0, stdout: `${hashOf("merging")}\n` } : { code: 1 };
  }
  if (words !== "HEAD") return null;
  return state.commits.length === 0
    ? fatal("ambiguous argument 'HEAD': unknown revision or path not in the working tree.")
    : { code: 0, stdout: `${commitOf(state)}\n` };
};

const STATUS =
  "--no-optional-locks status --porcelain=v2 --branch -z --no-renames --untracked-files=all --ignore-submodules=none";
const ADD = "--literal-pathspecs add --pathspec-from-file=- --pathspec-file-nul";

/** What git is asked, answered; null for words the contract's table hasn't. */
const answered = async (folder: Word, args: readonly Word[]): Promise<Answer | null> => {
  const state = readState(folder);
  const words = args.join(" ");
  if (words === STATUS) return status(state);
  if (words === ADD) return add(state);
  if (words === "write-tree") {
    const paused = await afterPause(folder, state);
    return writeTree(paused);
  }
  if (words === "reset --quiet") {
    return state.busy ? locked(state) : { code: 0, state: { ...state, index: headOf(state) } };
  }
  if (args[0] === "rev-parse") return revParse(state, args.slice(1).join(" "));
  const [verb, quiet, message, ...more] = args;
  if (verb !== "commit" || quiet !== "--quiet" || more.length > 0) return null;
  return message?.startsWith(SUBJECT) === true
    ? commit(state, message.slice(SUBJECT.length))
    : null;
};

const [, , folder = "", ...args] = process.argv;
const { top } = readState(folder);
const verb = args.find((arg) => !arg.startsWith("--")) ?? "";
const atTop = realpathSync(process.cwd()) === top;
const isAsked = atTop || args.join(" ") === "rev-parse --show-toplevel";
const answer = isAsked ? await answered(folder, args) : null;
if (answer === null) {
  process.stderr.write(
    `the stand-in git isn't asked this by the contract: git ${args.join(" ")}, in ${process.cwd()}\n`,
  );
  process.exitCode = 97;
} else {
  writeState(folder, { ...(answer.state ?? readState(folder)), last: verb });
  process.stdout.write(answer.stdout ?? "");
  process.stderr.write(answer.stderr ?? "");
  process.exitCode = answer.code;
}
