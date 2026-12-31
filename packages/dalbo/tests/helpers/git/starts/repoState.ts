import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import {
  blobSchema,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { toolArgSchema } from "#src/adapters/ports.ts";

/**
 * What the starts' stand-in for git keeps between its runs (slice-044): commits, branches, and the folders git knows, in
 * one file. A commit's id is made from what's in it, so two repos given the same steps have the same ids.
 */

const treeSchema = z.record(filePathSchema, fileTextSchema);
export type Tree = Readonly<Inferred<typeof treeSchema>>;

const madeSchema = z.strictObject({
  parent: commitSchema.nullable(),
  /** A merge's second parent: what was merged in. */
  merged: commitSchema.optional(),
  subject: fileTextSchema,
  files: treeSchema,
});
export type Made = Inferred<typeof madeSchema>;

/** A folder git knows: the first is the main checkout. Its mark is the reason for git's own lock on it. */
const folderSchema = z.strictObject({
  at: filePathSchema,
  branch: branchNameSchema.nullable(),
  head: commitSchema,
  mark: fileTextSchema.nullable(),
  index: treeSchema,
});
export type Folder = Inferred<typeof folderSchema>;

/** What a test has fail once: the git step, or the install. */
export const stopSchema = z.enum(["folder", "install", "branch", "add", "commit", "unmark"]);
export type Stop = Inferred<typeof stopSchema>;

/** A program run where it was run, as it was asked: git's writes, and each install. */
const ranSchema = z.strictObject({
  program: z.enum(["git", "pnpm"]),
  at: filePathSchema,
  words: z.array(toolArgSchema),
  ci: fileTextSchema.nullable(),
});
export type Ran = Inferred<typeof ranSchema>;

const stateSchema = z.strictObject({
  commits: z.record(commitSchema, madeSchema),
  /** The folder each commit's files are put in, by its id: `<the store>.code`, where dalbo reads them. */
  commitsIn: filePathSchema,
  branches: z.record(branchNameSchema, commitSchema),
  folders: z.array(folderSchema).min(1),
  ran: z.array(ranSchema),
  stop: stopSchema.nullable(),
});
export type State = Inferred<typeof stateSchema>;

const stateAt = (kept: FilePath): FilePath => filePathSchema.parse(join(kept, "state.json"));

export const readState = (kept: FilePath): State =>
  stateSchema.parse(JSON.parse(readFileSync(stateAt(kept), "utf8")));

/** Each commit's files where a dalbo with a test's store reads them: git is asked for none of them. */
const commitsPut = ({ commits, commitsIn }: State): void => {
  for (const [commit, { files }] of Object.entries(commits)) {
    const at = join(commitsIn, commit);
    if (existsSync(at)) continue;
    mkdirSync(at, { recursive: true });
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(at, name)), { recursive: true });
      writeFileSync(join(at, name), text);
    }
  }
};

/** Written beside and renamed, so nobody reads half of it. */
export const writeState = (kept: FilePath, state: State): void => {
  commitsPut(state);
  writeFileSync(`${stateAt(kept)}.new`, JSON.stringify(state));
  renameSync(`${stateAt(kept)}.new`, stateAt(kept));
};

export const blobOf = (text: FileText) =>
  blobSchema.parse(
    createHash("sha1")
      .update(`blob ${String(Buffer.byteLength(text))}\0${text}`)
      .digest("hex"),
  );

/** A commit put in, on nothing's line yet: the state with it, and its id. */
export const withCommit = (state: State, made: Made) => {
  const files = Object.fromEntries(
    Object.entries(made.files).toSorted(([one], [other]) => (one < other ? -1 : 1)),
  );
  const id = commitSchema.parse(
    createHash("sha1")
      .update(JSON.stringify({ ...made, files }))
      .digest("hex"),
  );
  return { id, state: { ...state, commits: { ...state.commits, [id]: { ...made, files } } } };
};

/** The commits from `from` back to the first, by first parents. */
export const lineOf = (state: State, from: Commit): readonly Commit[] => {
  const parent = state.commits[from]?.parent ?? null;
  return parent === null ? [from] : [from, ...lineOf(state, parent)];
};

/** Every commit `from` has, itself first: by both parents of a merge. */
export const everyOf = (state: State, from: Commit): readonly Commit[] => {
  // A set is gone through to its end, what's added on the way too, each once.
  const found = new Set<Commit>([from]);
  for (const commit of found) {
    const { parent = null, merged = null } = state.commits[commit] ?? {};
    if (parent !== null) found.add(parent);
    if (merged !== null) found.add(merged);
  }
  return [...found];
};

/** Not the repo's: the tests' stores and drafts, git's own, and what an install leaves. */
const OUTSIDE = /^(?:store|records|node_modules|\.git)(?:\/|$)|^store\./u;

/** Every file of the repo's in a folder, as it stands on disk. */
export const filesAt = (at: FilePath): Tree => {
  if (!existsSync(at)) return {};
  const names = readdirSync(at, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(at, join(entry.parentPath, entry.name)))
    .filter((name) => !OUTSIDE.test(name));
  return treeSchema.parse(
    Object.fromEntries(
      names.toSorted().map((name) => [name, readFileSync(join(at, name), "utf8")]),
    ),
  );
};

/** The names whose text isn't the same in the two. */
export const differing = (one: Tree, other: Tree): readonly FilePath[] =>
  [...new Set([...Object.keys(one), ...Object.keys(other)])]
    .map((name) => filePathSchema.parse(name))
    .filter((name) => one[name] !== other[name])
    .toSorted();
