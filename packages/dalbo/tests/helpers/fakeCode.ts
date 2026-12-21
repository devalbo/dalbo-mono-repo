import { createHash } from "node:crypto";
import {
  type BranchStart,
  type Code,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type Landed,
  type SliceStartAsked,
} from "../../src/adapters/ports.ts";
import { type Blob, blobSchema, type Commit, commitSchema } from "../../src/facts/sliceSchema.ts";
import { byteOrder, CommitUnknown } from "../../src/adapters/node/committedFiles.ts";
import { landedOver } from "./fakeLanded.ts";

/** The fake repo's first commit, and its moniker's fallback, the first 12 of it. */
export const ROOT_COMMIT: Commit = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");

/** The state the fake `Code` answers from. */
export interface FakeCode {
  /** Each branch there, by name, to its head. */
  readonly branches?: Readonly<Record<string, Commit>>;
  /** What each branch began with; a branch there with none given has nothing of its own yet. */
  readonly starts?: Readonly<Record<string, BranchStart>>;
  /** Whether the working tree has changes; none unless said. */
  readonly uncommitted?: boolean;
  /** The files each branch holds, by its name, as `holds` finds them; none unless said. */
  readonly holding?: Readonly<Record<string, readonly string[]>>;
  /** Whether dalbo is released, landed unless said; "fails" as git failing. Each ask recorded. */
  readonly landed?: Landed | "fails";
  readonly landedAsked?: FilePath[];
  /** The commit dalbo's own checkout is at; none, as a package installed, unless given. */
  readonly dalboCommit?: Commit;
  /** The commit checked out, for a block's run; the root commit unless given. */
  readonly head?: Commit;
  /** Each commit's files, by repo path, as `filesAt` serves them; a commit not here is `COMMIT_UNKNOWN`. */
  readonly committed?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

/** The hash git gives text as a blob (SHA-1): `blob <length>\0<text>`, hashed. */
export const gitBlobOf = (text: FileText): Blob =>
  blobSchema.parse(
    createHash("sha1")
      .update(`blob ${String(Buffer.byteLength(text))}\0${text}`)
      .digest("hex"),
  );

/**
 * `Code` answering from fixed state: the repo at /repo, its branches and how they began. A start
 * is recorded; no git is made.
 */
export const codeOver = (state: FakeCode, startsAsked: SliceStartAsked[]): Code => {
  const branches = new Map(Object.entries(state.branches ?? {}));
  const starts = new Map(Object.entries(state.starts ?? {}));
  return {
    repoIdentity: () => Promise.resolve(ROOT_COMMIT),
    dalboCommit: () => Promise.resolve(state.dalboCommit ?? null),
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
      return Promise.resolve();
    },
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
