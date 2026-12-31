import { basename } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  branchNameSchema,
  type Commit,
  commitSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import type { ToolArg, ToolInput } from "#src/adapters/ports.ts";
import {
  blobOf,
  differing,
  everyOf,
  filesAt,
  type Folder,
  lineOf,
  type State,
} from "./repoState.ts";

/** What the starts' stand-in answers to a question, as git would (slice-044). None of these changes anything. */

/** What a run came to; `state` where it changed something. */
export interface Answer {
  readonly code: NonNullable<typeof process.exitCode>;
  readonly out?: FileText;
  readonly err?: FileText;
  readonly state?: State;
}
export interface Asked {
  readonly state: State;
  readonly folder: Folder;
  readonly words: readonly ToolArg[];
  readonly input: ToolInput | null;
}

const lines = (all: readonly ShownWords[]): Answer => ({
  code: 0,
  out: fileTextSchema.parse(all.map((line) => `${line}\n`).join("")),
});
/** The same, NUL after each. */
const nul = (all: readonly ShownWords[]): Answer => ({
  code: 0,
  out: fileTextSchema.parse(all.map((line) => `${line}\0`).join("")),
});
export const said = (code: Answer["code"], err: ShownWords): Answer => ({
  code,
  err: fileTextSchema.parse(`${err}\n`),
});

/** What a name comes to: `HEAD`, a branch by its name or in full, a commit there is, or the one before any of them, by a `^` last. */
export const commitNamed = (
  { state, folder }: Pick<Asked, "state" | "folder">,
  name: ShownWords | ToolArg | undefined,
): Commit | null => {
  if (name?.endsWith("^") === true) {
    const after = commitNamed({ state, folder }, shownWords(name.slice(0, -1)));
    return after === null ? null : (lineOf(state, after)[1] ?? null);
  }
  const bare = (name ?? "").replace(/\^\{commit\}$/u, "").replace(/^refs\/heads\//u, "");
  if (bare === "HEAD") return folder.head;
  const branch = branchNameSchema.safeParse(bare);
  const of = branch.success ? state.branches[branch.data] : undefined;
  if (of !== undefined) return of;
  const commit = commitSchema.safeParse(bare);
  return commit.success && state.commits[commit.data] !== undefined ? commit.data : null;
};

const flagsAndNames = (words: Asked["words"]) => ({
  flags: new Set(words.filter((word) => word.startsWith("-")).map(String)),
  names: words.filter((word) => !word.startsWith("-")),
});

const revParse = (asked: Asked): Answer => {
  const { flags, names } = flagsAndNames(asked.words);
  const main = asked.state.folders[0]?.at;
  if (flags.has("--show-toplevel")) return lines([shownWords(asked.folder.at)]);
  if (flags.has("--git-common-dir")) return lines([shownWords(`${String(main)}/.git`)]);
  if (flags.has("--git-dir") || flags.has("--absolute-git-dir")) {
    const own = asked.folder.at === main ? "" : `/worktrees/${basename(asked.folder.at)}`;
    return lines([shownWords(`${String(main)}/.git${own}`)]);
  }
  if (flags.has("--abbrev-ref")) return lines([shownWords(asked.folder.branch ?? "HEAD")]);
  const found = names.map((name) => commitNamed(asked, name));
  if (!found.includes(null)) return lines(found.map((id) => shownWords(String(id))));
  return flags.has("--quiet")
    ? { code: 1 }
    : said(128, shownWords(`fatal: bad revision '${names.join(" ")}'`));
};

const revList = (asked: Asked): Answer => {
  const { flags, names } = flagsAndNames(asked.words);
  const from = names.filter((name) => !name.startsWith("^") && name !== "1");
  const start = commitNamed(asked, from[0]);
  if (start === null) return said(128, shownWords(`fatal: bad revision '${String(from[0])}'`));
  const line = (flags.has("--first-parent") ? lineOf : everyOf)(asked.state, start);
  if (flags.has("--max-parents=0")) {
    const roots = line.filter((id) => asked.state.commits[id]?.parent === null);
    return lines(roots.map((id) => shownWords(id)));
  }
  const left = names
    .filter((name) => name.startsWith("^"))
    .map((name) => commitNamed(asked, shownWords(name.slice(1))))
    .flatMap((commit): readonly Commit[] => (commit === null ? [] : everyOf(asked.state, commit)));
  const own = line.filter((commit) => !left.includes(commit));
  return lines((flags.has("--reverse") ? own.toReversed() : own).map((id) => shownWords(id)));
};

/** The newest commit that two have: of those both have, the one no other of them has. */
const mergeBase = (asked: Asked): Answer => {
  const { flags, names } = flagsAndNames(asked.words);
  const [one, other] = names.map((name) => commitNamed(asked, name));
  if (one === undefined || other === undefined || one === null || other === null)
    return said(128, shownWords("fatal: Not a valid commit name"));
  const { state } = asked;
  const ofOther = everyOf(state, other);
  if (flags.has("--is-ancestor")) return { code: ofOther.includes(one) ? 0 : 1 };
  const both = everyOf(state, one).filter((each) => ofOther.includes(each));
  const older = new Set(both.flatMap((each) => everyOf(state, each).slice(1)));
  const newest = both.filter((each) => !older.has(each)).slice(0, 1);
  return lines(newest.map((id) => shownWords(id)));
};

const diffTree = (asked: Asked): Answer => {
  const { flags, names } = flagsAndNames(asked.words);
  const [before, after] = names.map((name) => commitNamed(asked, name) ?? asked.folder.head);
  if (before === undefined || after === undefined)
    return said(129, shownWords("usage: git diff-tree"));
  const [was, now] = [
    asked.state.commits[before]?.files ?? {},
    asked.state.commits[after]?.files ?? {},
  ];
  if (flags.has("--name-only")) {
    const mended = differing(was, now).filter((name) => was[name] !== undefined);
    return { code: 0, out: fileTextSchema.parse(mended.map((name) => `${name}\0`).join("")) };
  }
  const added = differing(was, now).flatMap((name) => {
    const text = now[name];
    return was[name] === undefined && text !== undefined
      ? [`:000000 100644 ${"0".repeat(40)} ${blobOf(text)} A\0${name}\0`]
      : [];
  });
  return { code: 0, out: fileTextSchema.parse(added.join("")) };
};

/** `ls-tree`: the files at a commit, or their names, each at or under one asked for. */
const lsTree = (asked: Asked): Answer => {
  const { flags, names } = flagsAndNames(asked.words);
  const [at, ...under] = names;
  const commit = commitNamed(asked, at);
  if (commit === null) return said(128, shownWords(`fatal: Not a valid object name ${String(at)}`));
  const found = Object.entries(asked.state.commits[commit]?.files ?? {}).filter(([name]) =>
    under.some((one) => name === one || name.startsWith(`${one}/`)),
  );
  if (flags.has("--name-only")) return lines(found.map(([name]) => shownWords(name)));
  return nul(found.map(([name, text]) => shownWords(`100644 blob ${blobOf(text)}\t${name}`)));
};

const status = ({ state, folder, words }: Asked): Answer => {
  const head = state.commits[folder.head]?.files ?? {};
  const now = filesAt(folder.at);
  const changed = differing(head, now).map((name) => {
    if (folder.index[name] === undefined) return shownWords(`?? ${name}`);
    return shownWords(
      `${head[name] === folder.index[name] ? " " : "A"}${folder.index[name] === now[name] ? " " : "M"} ${name}`,
    );
  });
  return words.some((word) => word === "-z")
    ? { code: 0, out: fileTextSchema.parse(changed.map((line) => `${line}\0`).join("")) }
    : lines(changed);
};

/** `worktree list --porcelain`: a paragraph a folder. */
export const foldersListed = ({ state, words }: Asked): Answer => {
  const end = words.some((word) => word === "-z") ? "\0" : "\n";
  const paragraphs = state.folders.map(({ at, head, branch, mark }) =>
    [
      `worktree ${at}`,
      `HEAD ${head}`,
      branch === null ? "detached" : `branch refs/heads/${branch}`,
      ...(mark === null ? [] : [`locked ${mark}`.trimEnd()]),
      "",
    ]
      .map((line) => `${line}${end}`)
      .join(""),
  );
  return { code: 0, out: fileTextSchema.parse(paragraphs.join("")) };
};

/** `show <commit>:<path>` and `cat-file blob`, the text of a file at a commit. */
const show = (asked: Asked): Answer => {
  const [at = "", ...path] = String(asked.words.at(-1)).split(":");
  const commit = commitNamed(asked, shownWords(at));
  const files = commit === null ? {} : (asked.state.commits[commit]?.files ?? {});
  const text = Object.entries(files).find(([name]) => name === path.join(":"))?.[1];
  return text === undefined
    ? said(128, shownWords("fatal: path does not exist"))
    : { code: 0, out: text };
};

const lsFiles = ({ folder, words }: Asked): Answer => {
  const name = String(words.at(-1)).replace(":(top,literal)", "");
  const kept = Object.keys(folder.index).filter((each) => each === name);
  return nul(kept.map((each) => shownWords(each)));
};

/** Each question it knows, by git's own word for it. */
export const READS = new Map([
  ["rev-parse", revParse],
  ["rev-list", revList],
  ["merge-base", mergeBase],
  ["diff-tree", diffTree],
  ["ls-tree", lsTree],
  ["ls-files", lsFiles],
  ["status", status],
  ["show", show],
  [
    "hash-object",
    ({ input }: Asked) => lines([shownWords(blobOf(fileTextSchema.parse(input ?? "")))]),
  ],
]);
