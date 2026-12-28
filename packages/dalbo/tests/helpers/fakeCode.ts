import { createHash } from "node:crypto";
import type { RunningDalbo } from "#src/workspace/shipped/build.contract.ts";
import {
  type BranchStart,
  type Code,
  type Landed,
  type SliceStartAsked,
} from "#src/adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type Blob,
  blobSchema,
  type Commit,
  branchNameSchema,
  commitSchema,
  planPathSchema,
} from "dalbo-facts";
import type { BranchAt } from "#src/facts/landing/landing.contract.ts";
import type { z } from "zod";
import { ROOT_COMMIT } from "dalbo-facts/shared-test";
import { byteOrder, CommitUnknown } from "#src/adapters/node/committedFiles.ts";
import { landedOver } from "./fakeLanded.ts";

/** A branch as a test writes it. */
type BranchTyped = z.input<typeof branchNameSchema>;

/** The state the fake `Code` answers from. */
export interface FakeCode {
  /** Each branch there, by name, to its head. */
  readonly branches?: Readonly<Record<BranchTyped, Commit>>;
  /** What each branch began with; a branch there with none given has nothing of its own yet. */
  readonly starts?: Readonly<Record<BranchTyped, BranchStart>>;
  /** What git has of each branch, as `branchesAt` answers; a branch not here is gone (slice-059). */
  readonly work?: Readonly<Record<BranchTyped, BranchAt>>;
  /** Whether the working tree has changes; none unless said. */
  readonly uncommitted?: boolean;
  /** The files each branch holds, by its name, as `holds` finds them; none unless said. */
  readonly holding?: Readonly<Record<BranchTyped, readonly z.input<typeof planPathSchema>[]>>;
  /** Whether dalbo is released, landed unless said; "fails" as git failing. Each ask recorded. */
  readonly landed?: Landed | "fails";
  readonly landedAsked?: FilePath[];
  /** Which dalbo is running; the source, in no checkout, unless given. */
  readonly running?: RunningDalbo;
  /** The commit checked out, for a block's run; the root commit unless given. */
  readonly head?: Commit;
  /** Each commit's files, by repo path, as `filesAt` serves them; a commit not here is `COMMIT_UNKNOWN`. */
  readonly committed?: Readonly<
    Record<
      z.input<typeof commitSchema>,
      Readonly<Record<z.input<typeof filePathSchema>, z.input<typeof fileTextSchema>>>
    >
  >;
}

/** The hash git gives text as a blob (SHA-1): `blob <length>\0<text>`, hashed. */
export const gitBlobOf = (text: FileText): Blob =>
  blobSchema.parse(
    createHash("sha1")
      .update(`blob ${String(Buffer.byteLength(text))}\0${text}`)
      .digest("hex"),
  );

/** What only a start by `--in` asks, which is tried over the git in memory (`startGit.ts`): refused here. */
const NO_LOOKS: Code["startLooks"] = {
  worktrees: () => Promise.reject(new Error("the fixed Code has no worktrees")),
  onLine: () => Promise.reject(new Error("the fixed Code has no lines")),
  changed: () => Promise.reject(new Error("the fixed Code has no changes")),
  branchHas: () => Promise.reject(new Error("the fixed Code has no commits")),
};

/**
 * `Code` answering from fixed state: the repo at /repo, its branches and how they began. A start
 * is recorded; no git is made.
 */
export const codeOver = (state: FakeCode, startsAsked: SliceStartAsked[]): Code => {
  const branches = new Map(Object.entries(state.branches ?? {}));
  const starts = new Map(Object.entries(state.starts ?? {}));
  return {
    repoIdentity: () => Promise.resolve(ROOT_COMMIT),
    running: () => Promise.resolve(state.running ?? { kind: "source", commit: null }),
    repoRoot: () => Promise.resolve(filePathSchema.parse("/repo")),
    head: () => Promise.resolve(state.head ?? ROOT_COMMIT),
    whereWorkStarts: (_cwd, onto) => Promise.resolve(branches.get(onto) ?? null),
    sliceStart: (_cwd, branch, onto) => {
      const given = starts.get(branch);
      if (given !== undefined) {
        return Promise.resolve(given);
      }
      if (!branches.has(branch)) {
        return Promise.resolve({ kind: "missing" });
      }
      return Promise.resolve(branches.has(onto) ? { kind: "empty" } : { kind: "onto-missing" });
    },
    holds: (_cwd, branch, file) => Promise.resolve((state.holding?.[branch] ?? []).includes(file)),
    hashOf: (_cwd, text) => Promise.resolve(gitBlobOf(text)),
    startSlice: (_cwd, asked) => {
      startsAsked.push(asked);
      return Promise.resolve({ is: "printed" });
    },
    startLooks: { ...NO_LOOKS },
    branchesAt: (_cwd, asked) =>
      Promise.resolve(asked.map(({ branch }) => state.work?.[branch] ?? "gone")),
    hasUncommitted: () => Promise.resolve(state.uncommitted ?? false),
    landed: landedOver(state.landed, state.landedAsked),
    filesAt: (_cwd, commit, folder) => {
      const files = state.committed?.[commit];
      if (files === undefined) return Promise.reject(new CommitUnknown(commit));
      return Promise.resolve(
        Object.entries(files)
          .filter(([path]) => path.startsWith(`${folder}/`))
          .map(([path, text]) => ({
            path: filePathSchema.parse(path),
            text: fileTextSchema.parse(text),
          }))
          .toSorted((a, b) => byteOrder(a.path, b.path)),
      );
    },
  };
};
