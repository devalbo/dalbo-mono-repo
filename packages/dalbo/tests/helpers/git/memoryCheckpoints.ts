import { createHash } from "node:crypto";
import { fileTextSchema } from "../../../src/facts/basics/paths.ts";
import {
  type ChangedFile,
  type Checkpoints,
  type CheckpointPath,
  type CheckpointSubject,
  type GitWords,
  type MayStage,
  RECORDS,
  type StagedTree,
  stagedTreeSchema,
} from "../../../src/commits/checkpoint.contract.ts";
import { inByteOrder } from "../../../src/commits/gitStatus.ts";
import {
  type BranchName,
  commitSchema,
  measureValueSchema,
} from "../../../src/facts/kinds/brands.ts";
import type { CommitMade, GitByHand } from "./gitByHand.ts";

/** `Checkpoints` over an index in memory, no process run, and what drives it (slice-033b). */

type Texts = ReadonlyMap<ChangedFile, string>;

/** The files in memory beside those written by hand: a fake JSON store's, from the repo's top. */
export type AlsoThere = () => Texts;

interface Repo {
  branch: BranchName | null;
  merging: boolean;
  busy: boolean;
  refusing: GitWords | null;
  before: (() => Promise<void>) | null;
  readonly folder: Map<ChangedFile, string>;
  index: Map<ChangedFile, string>;
  readonly commits: CommitMade[];
}

const hex = (of: string): string => createHash("sha1").update(of).digest("hex");
const treeOf = (index: Texts): StagedTree =>
  stagedTreeSchema.parse(
    hex(JSON.stringify(inByteOrder(index.keys()).map((name) => [name, index.get(name)]))),
  );

/** The names two sets of files don't hold the same, in byte order. */
const differing = (one: Texts, other: Texts): readonly ChangedFile[] =>
  inByteOrder([...one.keys(), ...other.keys()]).filter((name) => one.get(name) !== other.get(name));

const under = (name: string, path: string): boolean => name === path || name.startsWith(`${path}/`);

/** `Checkpoints` over `repo`, whose folder also has what `also` gives. */
const over = (repo: Repo, folder: () => Texts, head: () => Texts): Checkpoints => {
  const changed = () =>
    inByteOrder([...differing(folder(), repo.index), ...differing(repo.index, head())]);
  const staging = (paths: readonly CheckpointPath[], may: MayStage) =>
    changed().filter((name) => paths.some((path) => under(name, path)) && may(name));
  return {
    state: () =>
      Promise.resolve({
        branch: repo.branch,
        merging: repo.merging,
        staged: [...differing(repo.index, head())],
      }),
    changed: (_top, paths) =>
      Promise.resolve(
        inByteOrder(paths.filter((path) => changed().some((name) => under(name, path)))),
      ),
    stage: (_top, paths, may) => {
      const picked = staging(paths, may);
      if (picked.length === 0) return Promise.resolve({ is: "nothing" });
      if (repo.busy) return Promise.resolve({ is: "busy", stillStaged: false });
      for (const name of picked) stagedIn(repo, name, folder());
      return Promise.resolve({
        is: "staged",
        tree: treeOf(repo.index),
        files: measureValueSchema.parse(picked.length),
      });
    },
    commit: async (_top, subject, tree) => {
      const { before } = repo;
      repo.before = null;
      await before?.();
      if (repo.busy) return { is: "busy" };
      if (treeOf(repo.index) !== tree) return { is: "changed" };
      if (repo.refusing !== null) return { is: "refused", words: repo.refusing };
      return { is: "committed", commit: committedIn(repo, subject) };
    },
    unstage: () => {
      if (repo.busy) return Promise.resolve("busy");
      repo.index = new Map(head());
      return Promise.resolve("unstaged");
    },
  };
};

/** `name` staged as `folder` has it, removed when it has none. */
const stagedIn = (repo: Repo, name: ChangedFile, folder: Texts): void => {
  const text = folder.get(name);
  if (text === undefined) repo.index.delete(name);
  else repo.index.set(name, text);
};

const committedIn = (repo: Repo, subject: CheckpointSubject) => {
  const files = new Map([...repo.index].map(([name, text]) => [name, fileTextSchema.parse(text)]));
  repo.commits.push({ subject, files });
  return commitSchema.parse(hex(`${String(repo.commits.length)} ${subject}`));
};

/** `change` made, at once. */
const did = (change: () => void): Promise<void> => Promise.resolve().then(change);

/** Each a change made to `repo`, done at once. */
const byHand = (repo: Repo, folder: () => Texts, head: () => Texts): GitByHand => {
  return {
    branch: (name) => did(() => void (repo.branch = name)),
    merging: (yes) => did(() => void (repo.merging = yes)),
    file: (name, text) =>
      did(() => {
        if (text === null) repo.folder.delete(name);
        else repo.folder.set(name, text);
      }),
    stage: (name) =>
      did(() => {
        stagedIn(repo, name, folder());
      }),
    busy: (yes) => did(() => void (repo.busy = yes)),
    refusing: (words) => did(() => void (repo.refusing = words)),
    beforeCommit: (run) => did(() => void (repo.before = run)),
    staged: () => Promise.resolve(differing(repo.index, head())),
    commits: () => Promise.resolve([...repo.commits]),
  };
};

/** On `records`, nothing committed yet, nothing staged. */
export const memoryCheckpoints = (
  also: AlsoThere = () => new Map(),
): { readonly checkpoints: Checkpoints; readonly git: GitByHand } => {
  const repo: Repo = {
    branch: RECORDS,
    merging: false,
    busy: false,
    refusing: null,
    before: null,
    folder: new Map(),
    index: new Map(),
    commits: [],
  };
  const folder = (): Texts => new Map([...also(), ...repo.folder]);
  const head = (): Texts => repo.commits.at(-1)?.files ?? new Map();
  return { checkpoints: over(repo, folder, head), git: byHand(repo, folder, head) };
};
