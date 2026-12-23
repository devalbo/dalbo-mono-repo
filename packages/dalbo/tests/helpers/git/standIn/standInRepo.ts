import { existsSync } from "node:fs";
import { chmod, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { tempFolder } from "dalbo-vitest-preset";
import {
  type FilePath,
  filePathSchema,
  fileTextSchema,
} from "../../../../src/facts/basics/paths.ts";
import {
  changedFileSchema,
  checkpointSubjectSchema,
} from "../../../../src/commits/checkpoint.contract.ts";
import type { CommitMade, GitByHand } from "../gitByHand.ts";
import {
  differing,
  goOnAt,
  headOf,
  pausedAt,
  readState,
  START,
  type State,
  textAt,
  type Tree,
  writeState,
} from "./state.ts";

/** A repo whose git is the stand-in's (slice-033b): what drives it by hand, and the folder to put first on the `PATH`. */
export interface StandInRepo {
  readonly top: FilePath;
  readonly path: FilePath;
  readonly git: GitByHand;
}

const PROCESS = join(import.meta.dirname, "gitProcess.ts");
const LOOK_MS = 5;

/** `run` once the stand-in waits, then the stand-in let go on; what `run` threw, kept for the next read. */
const between = async (folder: string, run: () => Promise<void>): Promise<unknown> => {
  while (!existsSync(pausedAt(folder))) {
    // Not held open by a commit that never comes: the test ends, and this with it.
    await sleep(LOOK_MS, null, { ref: false });
  }
  try {
    await run();
    return null;
  } catch (thrown) {
    return thrown;
  } finally {
    await rm(pausedAt(folder));
    await writeFile(goOnAt(folder), "");
  }
};

/** A tree's files as a test reads them. */
const filesOf = (tree: Tree): CommitMade["files"] =>
  new Map(
    Object.entries(tree).map(([name, text]) => [
      changedFileSchema.parse(name),
      fileTextSchema.parse(text),
    ]),
  );

/** What's staged, and what's been committed. */
const readBy = (read: () => State): Pick<GitByHand, "staged" | "commits"> => ({
  staged: () => {
    const state = read();
    const names = differing(headOf(state), state.index);
    return Promise.resolve(names.map((name) => changedFileSchema.parse(name)));
  },
  commits: () =>
    Promise.resolve(
      read().commits.map(({ subject, files }) => ({
        subject: checkpointSubjectSchema.parse(subject),
        files: filesOf(files),
      })),
    ),
});

/** A file in the folder, written or removed: git isn't told. */
const fileIn =
  (top: FilePath): GitByHand["file"] =>
  async (name, text) => {
    const path = join(top, name);
    if (text === null) {
      await rm(path);
      return;
    }
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text);
  };

const drivenAt = (folder: string, top: FilePath): GitByHand => {
  let threw: unknown = null;
  const set = (change: (state: State) => Partial<State>): Promise<void> => {
    const state = readState(folder);
    writeState(folder, { ...state, ...change(state) });
    return Promise.resolve();
  };
  return {
    branch: (branch) => set(() => ({ branch })),
    merging: (merging) => set(() => ({ merging })),
    busy: (busy) => set(() => ({ busy })),
    refusing: (hook) => set(() => ({ hook })),
    file: fileIn(top),
    stage: (name) =>
      set(({ index }) => {
        const { [name]: _was, ...rest } = index;
        const text = textAt(top, name);
        return { index: text === null ? rest : { ...rest, [name]: text } };
      }),
    beforeCommit: async (run) => {
      await rm(goOnAt(folder), { force: true });
      await set(() => ({ pausing: true }));
      void between(folder, run).then((thrown) => {
        threw = thrown;
      });
    },
    ...readBy(() => {
      if (threw !== null) throw new Error("what ran before the commit failed", { cause: threw });
      return readState(folder);
    }),
  };
};

/** The stand-in over `folder` as its repo's top: on `records`, nothing committed, so every file there is a new one. */
export const standInRepo = async (folder: FilePath): Promise<StandInRepo> => {
  const top = filePathSchema.parse(await realpath(folder));
  const path = filePathSchema.parse(tempFolder("dalbo-stand-in-git-"));
  writeState(path, { ...START, top, index: {}, commits: [] });
  const git = join(path, "git");
  await writeFile(git, `#!/bin/sh\nexec "${process.execPath}" "${PROCESS}" "${path}" "$@"\n`);
  await chmod(git, 0o755);
  return { top, path, git: drivenAt(path, top) };
};
