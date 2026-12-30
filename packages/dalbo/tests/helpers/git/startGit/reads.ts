import { commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import {
  type ProcessOutput,
  type ToolArg,
  toolArgSchema,
  type ToolInput,
} from "#src/adapters/ports.ts";
import { gitBlobOf } from "#tests/helpers/fakeCode.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";
import {
  type Checkout,
  commitOf,
  fatal,
  filesAt,
  inFolder,
  lineOf,
  nul,
  type Repo,
  type Word,
} from "./repo.ts";

/** What the git in memory answers, changing nothing. Null: words it isn't told of. */

const ADDED = toolArgSchema.parse("--diff-filter=A");
const REVERSED = toolArgSchema.parse("--reverse");

export interface Asked {
  readonly repo: Repo;
  readonly checkout: Checkout;
  readonly words: readonly ToolArg[];
  readonly input: ToolInput | null;
}
type Read = (asked: Asked) => ProcessOutput | null;

/** Each file that isn't as committed, a new one too. */
const status: Read = ({ repo, checkout }) => {
  const { folder, head } = checkout;
  const files = filesAt(repo, head);
  const there = [...repo.held.keys()]
    .filter((file) => file.startsWith(`${folder}/`))
    .map((file) => filePathSchema.parse(file.slice(folder.length + 1)));
  const names = new Set([...there, ...files.keys()]);
  return nul(
    [...names]
      .filter((name) => repo.held.get(inFolder(checkout, name)) !== files.get(name))
      .map((name) => `?? ${name}`),
  );
};

const difference: Read = ({ repo, words }) => {
  const [was, now] = [words.at(-2), words.at(-1)].map((word) =>
    filesAt(repo, commitOf(repo, word)),
  );
  if (was === undefined || now === undefined) return null;
  if (words.includes(ADDED)) {
    return nul(
      [...now]
        .filter(([name]) => !was.has(name))
        .map(([name, text]) => `:000000 100644 ${"0".repeat(40)} ${gitBlobOf(text)} A\0${name}`),
    );
  }
  return nul([...was.keys()].filter((name) => was.get(name) !== now.get(name)));
};

const revList: Read = ({ repo, words }) => {
  if (words[0] === "--max-parents=0") return out([...repo.commits.keys()][0], 0, "");
  const named = words.filter((word) => !word.startsWith("--"));
  const [head = null, without = null] = named.map((word) =>
    commitOf(repo, toolArgSchema.parse(word.replace(/^\^/u, ""))),
  );
  if (head === null || (named.length === 2 && without === null)) return fatal("bad revision");
  const left = new Set(without === null ? [] : lineOf(repo, without));
  const line = lineOf(repo, head).filter((commit) => !left.has(commit));
  return out((words.includes(REVERSED) ? line.toReversed() : line).join("\n"), 0, "");
};

/** The commit before the one named with a `^` last. */
const beforeIt = (repo: Repo, name: ToolArg): ProcessOutput => {
  const after = commitOf(repo, toolArgSchema.parse(name.slice(0, -1)));
  const before = after === null ? undefined : lineOf(repo, after)[1];
  return before === undefined ? fatal("Needed a single revision") : out(before, 0, "");
};

const revParse: Read = ({ repo, checkout, words }) => {
  const name = words.at(-1);
  if (name === "HEAD") return out(checkout.head, 0, "");
  if (name?.endsWith("^") === true) return beforeIt(repo, name);
  const commit = commitOf(repo, words.at(-1));
  return commit === null ? out("", 1, "") : out(commit, 0, "");
};

const lsTree: Read = ({ repo, words }) => {
  const asked = filePathSchema.parse(words.at(-1));
  return nul(
    [...filesAt(repo, commitOf(repo, words.at(-3)))]
      .filter(([name]) => name === asked)
      .map(([name, text]) => `100644 blob ${gitBlobOf(text)}\t${name}`),
  );
};

const catFile: Read = ({ repo, input }) => {
  const [commit, name] = fileTextSchema.parse(input).replace("\0", "").split(":");
  const text = filesAt(repo, commitSchema.parse(commit)).get(filePathSchema.parse(name));
  return text === undefined
    ? null
    : out(`${gitBlobOf(text)} blob ${String(Buffer.byteLength(text))}\n${text}\n`, 0, "");
};

export const READS: ReadonlyMap<Word, Read> = new Map<Word, Read>([
  ["status", status],
  ["diff-tree", difference],
  ["rev-list", revList],
  ["rev-parse", revParse],
  ["ls-tree", lsTree],
  ["cat-file", catFile],
  ["show-ref", ({ repo, words }) => out("", commitOf(repo, words.at(-1)) === null ? 1 : 0, "")],
  ["hash-object", ({ input }) => out(gitBlobOf(fileTextSchema.parse(input)), 0, "")],
]);
