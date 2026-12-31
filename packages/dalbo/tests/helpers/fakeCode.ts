import { createHash } from "node:crypto";
import type { RunningDalbo } from "#src/workspace/shipped/build.contract.ts";
import type { Context, ContextVersions, Landed } from "#src/adapters/ports.ts";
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
  repoIdSchema,
} from "dalbo-facts";
import type { z } from "zod";
import { ROOT_COMMIT } from "dalbo-facts/shared-test";
import { landedOver, LANDED } from "./fakeLanded.ts";
import {
  type BranchAt,
  type BranchStart,
  inByteOrderBy,
  type SliceStartAsked,
  systemNameSchema,
} from "dalbo-version-control";

/** A branch as a test writes it. */
type BranchTyped = z.input<typeof branchNameSchema>;

/** The state the fake version control answers from. */
export interface FakeCode {
  /** Each branch there, by name, to its head. */
  readonly branches?: Readonly<Record<BranchTyped, Commit>>;
  /** What each branch began with; a branch there with none given has nothing of its own yet. */
  readonly starts?: Readonly<Record<BranchTyped, BranchStart>>;
  /** What git has of each branch, as `branchesAt` answers; a branch not here is gone (slice-059). */
  readonly work?: Readonly<Record<BranchTyped, BranchAt>>;
  /** Whether the working tree has changes; none unless said. */
  readonly uncommitted?: boolean;
  /** The files each branch holds, by its name, as `has` finds them; none unless said. */
  readonly holding?: Readonly<Record<BranchTyped, readonly z.input<typeof planPathSchema>[]>>;
  /** Whether dalbo is released, landed unless said; "fails" as git failing. Each ask recorded. */
  readonly landed?: Landed | "fails";
  readonly landedAsked?: FilePath[];
  /** Which dalbo is running; the source, in no checkout, unless given. */
  readonly running?: RunningDalbo;
  /** The commit checked out, for a block's run; the root commit unless given. */
  readonly head?: Commit;
  /** Each commit's files, by repo path, as `filesAt` serves them; a commit not here ends the command. */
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

/** What only a start by `--in` asks, or no command does yet: tried over the git in memory (`startGit.ts`), and refused here. */
const notHere = () => Promise.reject(new Error("the fixed version control isn't told of this"));

/** A system nobody has heard of, so that code for one that's named is never reached by a test (slice-066, Design 11). */
const SYSTEM = systemNameSchema.parse({ shown: "a made-up system" });
const REPO_ID = repoIdSchema.parse(ROOT_COMMIT.slice(0, 12));

const historyOver = (state: FakeCode): ContextVersions["history"] => {
  const branches = new Map(Object.entries(state.branches ?? {}));
  return {
    whichRepo: () => Promise.resolve({ system: SYSTEM, own: REPO_ID }),
    isWhole: notHere,
    headOf: (_cwd, branch) => Promise.resolve(branches.get(branch) ?? null),
    sharedHeadOf: notHere,
    beenAt: notHere,
    partedFrom: notHere,
    leftAt: notHere,
    said: notHere,
    steps: notHere,
    has: (_cwd, branch, file) =>
      Promise.resolve((state.holding?.[branch] ?? []).some((each) => each === file)),
    textsAt: notHere,
    filesAt: (_cwd, commit, folder) => {
      const files = state.committed?.[commit];
      if (files === undefined) return Promise.reject(new Error(`no commit ${commit} here`));
      const under = Object.entries(files)
        .filter(([path]) => path === folder || path.startsWith(`${folder}/`))
        .map(([path, text]) => ({
          path: filePathSchema.parse(path),
          text: fileTextSchema.parse(text),
        }));
      return Promise.resolve(inByteOrderBy(under, ({ path }) => path));
    },
  };
};

const folderOver = (state: FakeCode): ContextVersions["workingFolder"] => ({
  top: () => Promise.resolve(filePathSchema.parse("/repo")),
  at: () => Promise.resolve(state.head ?? ROOT_COMMIT),
  onBranch: notHere,
  files: notHere,
  keeps: notHere,
  changed: () =>
    Promise.resolve(state.uncommitted === true ? [filePathSchema.parse("changed.ts")] : []),
  unsettled: notHere,
});

const branchesOver = (
  state: FakeCode,
  started: (asked: SliceStartAsked) => void,
): ContextVersions["branches"] => {
  const branches = new Set(Object.keys(state.branches ?? {}));
  const starts = new Map(Object.entries(state.starts ?? {}));
  return {
    sliceStart: (_cwd, branch, onto) => {
      const given = starts.get(branch);
      if (given !== undefined) return Promise.resolve(given);
      if (!branches.has(branch)) return Promise.resolve({ kind: "missing" });
      return Promise.resolve(branches.has(onto) ? { kind: "empty" } : { kind: "onto-missing" });
    },
    startSlice: (_cwd, asked) => {
      started(asked);
      return Promise.resolve({ is: "printed" });
    },
    branchesAt: (_cwd, asked) =>
      Promise.resolve(asked.map(({ branch }) => state.work?.[branch] ?? "gone")),
  };
};

/**
 * Version control, and which dalbo this is, answering from fixed state: the repo at /repo, its branches and how they began. A start is
 * recorded; nothing is made.
 */
export const versionsOver = (
  state: FakeCode,
  startsAsked: SliceStartAsked[],
): ContextVersions & Pick<Context, "itself"> => ({
  workingFolder: folderOver(state),
  history: historyOver(state),
  depths: { hashOf: (_cwd, text) => Promise.resolve(gitBlobOf(text)) },
  branches: branchesOver(state, (asked) => {
    startsAsked.push(asked);
  }),
  startLooks: { worktrees: notHere, branchHas: notHere },
  itself: {
    running: () => Promise.resolve(state.running ?? { kind: "source", commit: null }),
    landed: landedOver(state.landed ?? LANDED, state.landedAsked ?? []),
  },
});
