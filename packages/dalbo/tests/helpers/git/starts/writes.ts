import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { shownWords } from "dalbo-brands";
import { branchNameSchema, type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { type Answer, type Asked, commitNamed, foldersListed, said } from "./reads.ts";
import { differing, filesAt, type Folder, type State, type Tree, withCommit } from "./repoState.ts";

/** What the starts' stand-in does when it's asked to change something, on disk and in what it keeps (slice-044). */

/** The files of one tree put in place of another's; a file that's neither's is left. */
const filesPut = (at: FilePath, was: Tree, now: Tree): void => {
  for (const name of differing(was, now)) {
    const [path, text] = [join(at, name), now[name]];
    if (text === undefined) rmSync(path, { force: true });
    else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    }
  }
};

const withFolder = (state: State, folder: Folder): State => ({
  ...state,
  folders: state.folders.map((each) => (each.at === folder.at ? folder : each)),
});

/** The words after a flag that takes one, as `--reason <why>`. */
const after = (words: Asked["words"], flag: "--reason" | "-m") => {
  const at = words.findIndex((word) => word === flag);
  return at < 0 ? undefined : words[at + 1];
};

const folderAdded = (asked: Asked): Answer => {
  const { state, words } = asked;
  const why = after(words, "--reason");
  const [to, from = "HEAD"] = words.filter((word) => !word.startsWith("-") && word !== why);
  const at = filePathSchema.parse(resolve(asked.folder.at, String(to)));
  const head = commitNamed(asked, shownWords(from));
  if (head === null) return said(128, shownWords(`fatal: invalid reference: ${from}`));
  if (existsSync(at) && readdirSync(at).length > 0)
    return said(128, shownWords(`fatal: '${at}' already exists`));
  if (state.folders.some((each) => each.at === at))
    return said(128, shownWords(`fatal: '${at}' is a missing but already registered worktree`));
  if (words.some((word) => word === "-b"))
    return said(97, shownWords("the stand-in makes a folder with no branch"));
  const files = state.commits[head]?.files ?? {};
  mkdirSync(at, { recursive: true });
  filesPut(at, {}, files);
  writeFileSync(join(at, ".git"), "gitdir: the stand-in's\n");
  const marked = words.some((word) => word === "--lock");
  const mark = marked ? fileTextSchema.parse(why ?? "") : null;
  const folder: Folder = { at, branch: null, head, mark, index: files };
  return { code: 0, state: { ...state, folders: [...state.folders, folder] } };
};

const folderMarked = (asked: Asked, mark: Folder["mark"]): Answer => {
  const why = after(asked.words, "--reason");
  const to = asked.words.findLast((word) => !word.startsWith("-") && word !== why);
  const at = resolve(asked.folder.at, String(to));
  const folder = asked.state.folders.find((each) => each.at === at);
  if (folder === undefined)
    return said(128, shownWords(`fatal: '${String(to)}' is not a working tree`));
  if (mark === null && folder.mark === null)
    return said(128, shownWords(`fatal: '${at}' is not locked`));
  return { code: 0, state: withFolder(asked.state, { ...folder, mark }) };
};

const worktree = (asked: Asked): Answer => {
  const [verb, ...words] = asked.words;
  const more = { ...asked, words };
  if (verb === "add") return folderAdded(more);
  if (verb === "list") return foldersListed(more);
  if (verb === "unlock") return folderMarked(more, null);
  if (verb === "lock")
    return folderMarked(more, fileTextSchema.parse(after(words, "--reason") ?? ""));
  return said(97, shownWords(`the stand-in has no worktree ${String(verb)}`));
};

/** `switch <branch>`, or `switch -c <branch> <commit>`: refused for one that's there, or out in another folder, as git does. */
const switched = (asked: Asked): Answer => {
  const { state, folder, words } = asked;
  const making = words.some((word) => word === "-c");
  const [name, from = "HEAD"] = words.filter((word) => !word.startsWith("-"));
  const branch = branchNameSchema.parse(name);
  const there = state.branches[branch];
  if (making && there !== undefined)
    return said(128, shownWords(`fatal: a branch named '${branch}' already exists`));
  const out = state.folders.find((each) => each.branch === branch && each.at !== folder.at);
  if (out !== undefined)
    return said(128, shownWords(`fatal: '${branch}' is already used by worktree at '${out.at}'`));
  const head = making ? commitNamed(asked, shownWords(from)) : (there ?? null);
  if (head === null)
    return said(128, shownWords(`fatal: invalid reference: ${making ? from : branch}`));
  const files = state.commits[head]?.files ?? {};
  filesPut(folder.at, state.commits[folder.head]?.files ?? {}, files);
  return {
    code: 0,
    state: {
      ...withFolder(state, { ...folder, branch, head, index: files }),
      branches: { ...state.branches, [branch]: head },
    },
  };
};

const added = ({ state, folder, words }: Asked): Answer => {
  const now = filesAt(folder.at);
  const named = words.filter((word) => !word.startsWith("-"));
  const under = Object.entries(now).filter(([file]) =>
    named.some((name) => name === "." || file === name || file.startsWith(`${name}/`)),
  );
  if (under.length === 0)
    return said(128, shownWords(`fatal: pathspec '${named.join(" ")}' did not match any files`));
  const index = { ...folder.index, ...Object.fromEntries(under) };
  return { code: 0, state: withFolder(state, { ...folder, index }) };
};

const committed = ({ state, folder, words }: Asked): Answer => {
  const subject = fileTextSchema.parse(
    after(words, "-m") ?? String(words.find((word) => word.startsWith("--message="))).slice(10),
  );
  if (differing(state.commits[folder.head]?.files ?? {}, folder.index).length === 0)
    return said(1, shownWords("nothing to commit, working tree clean"));
  const made = withCommit(state, { parent: folder.head, subject, files: folder.index });
  const { branch } = folder;
  return {
    code: 0,
    state: {
      ...withFolder(made.state, { ...folder, head: made.id }),
      branches: branch === null ? state.branches : { ...state.branches, [branch]: made.id },
    },
  };
};

/** Each change it knows, by git's own word for it, and what a test calls the step. */
export const WRITES = new Map([
  ["worktree", worktree],
  ["switch", switched],
  ["add", added],
  ["commit", committed],
]);
