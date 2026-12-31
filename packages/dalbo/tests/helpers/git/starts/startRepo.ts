import { chmod, copyFile, mkdir, realpath, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { delimiter, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { envValueSchema } from "#src/adapters/ports.ts";
import { MAIN } from "#src/commands/sliceStart.ts";
import { type Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema, type FeatureCommand, readCommand } from "#tests/helpers/featureWords.ts";
import { passed, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import {
  BIN,
  dalboAt,
  envIn,
  freshWorkspace,
  type RealRun,
  storeOf,
} from "#tests/helpers/realDalbo.ts";
import { programTimed } from "#tests/helpers/sets/programTimes.ts";
import { setStoreId } from "#tests/helpers/sets/setStore.ts";
import { filesAt, readState, type State, withCommit, writeState } from "./repoState.ts";

/** A repo for a start's scenarios (slice-044): a workspace of its own with a store set up, its git and pnpm the stand-ins. */

export interface StartRepo {
  readonly main: FilePath;
  /** The folder a start is asked to make: not there yet. */
  readonly folder: FilePath;
  readonly state: () => State;
  readonly change: (how: (state: State) => State) => void;
  /** Where the stand-ins keep what they know. */
  readonly kept: FilePath;
  /** dalbo, run in a folder of the repo's, on the repo's store. */
  readonly dalbo: (at: FilePath, command: FeatureCommand) => Promise<RealRun>;
  /** A line as a person pastes it, in a shell. */
  readonly typed: (at: FilePath, line: FeatureCommand) => Promise<void>;
}

const TEMPLATE = join(import.meta.dirname, "../../../../../../docs/dalbo/plans/TEMPLATE.md");
const PROGRAMS = join(import.meta.dirname, "startPrograms.ts");
const SHOWN = fileTextSchema.parse("the repo as it was");

/** The two stand-ins, in a folder to put first on the `PATH`. */
const programsAt = async (kept: FilePath): Promise<void> => {
  for (const program of ["git", "pnpm"]) {
    const path = join(kept, program);
    await writeFile(
      path,
      `#!/bin/sh\nexec "${process.execPath}" "${PROGRAMS}" "${kept}" ${program} "$@"\n`,
    );
    await chmod(path, 0o755);
  }
};

/** Two commits, so `main`'s has a parent, and the main checkout on it. */
const begun = (main: FilePath): State => {
  const files = filesAt(main);
  const none: State = {
    commits: {},
    commitsIn: filePathSchema.parse(`${storeOf(main)}.code`),
    branches: {},
    folders: [],
    ran: [],
    stop: null,
  };
  const first = withCommit(none, {
    parent: null,
    subject: fileTextSchema.parse("first"),
    files: {},
  });
  const second = withCommit(first.state, { parent: first.id, subject: SHOWN, files });
  return {
    ...second.state,
    branches: { [MAIN]: second.id },
    folders: [{ at: main, branch: MAIN, head: second.id, mark: null, index: files }],
  };
};

const typedIn =
  (env: NodeJS.ProcessEnv): StartRepo["typed"] =>
  async (at, line) => {
    const child = programTimed(
      null,
      spawn("/bin/sh", ["-c", line], { cwd: at, env, stdio: ["ignore", "ignore", "pipe"] }),
    );
    const said: Buffer[] = [];
    child.stderr.on("data", (chunk: Buffer) => {
      said.push(chunk);
    });
    const code = await new Promise<RealRun["code"]>((resolve) => {
      child.on("close", resolve);
    });
    if (code !== 0)
      throw new Error(`${line}, exit ${String(code)}: ${Buffer.concat(said).toString()}`);
  };

/** A folder in git, as the stand-ins have it: what they keep, and the `PATH` they're first on. */
export interface InGit extends Pick<StartRepo, "main" | "kept" | "state" | "change" | "typed"> {
  readonly path: ReturnType<typeof envValueSchema.parse>;
}

/** `folder` in git, on `main`, with what it holds committed. */
export const inGit = async (folder: FilePath): Promise<InGit> => {
  const real = await realpath(folder);
  const main = filePathSchema.parse(real);
  const keptIn = await realpath(tempFolder("dalbo-start-git-"));
  const kept = filePathSchema.parse(keptIn);
  await programsAt(kept);
  writeState(kept, begun(main));
  const path = envValueSchema.parse(`${kept}${delimiter}${process.env["PATH"] ?? ""}`);
  return {
    main,
    kept,
    path,
    typed: typedIn(envIn(main, { PATH: path })),
    state: () => readState(kept),
    change: (how) => {
      writeState(kept, how(readState(kept)));
    },
  };
};

export const startRepo = async (world: Scenario): Promise<StartRepo> => {
  const workspace = await freshWorkspace();
  const plans = join(workspace, "docs", "dalbo", "plans");
  await mkdir(plans, { recursive: true });
  await copyFile(TEMPLATE, join(plans, "TEMPLATE.md"));
  const { path, ...git } = await inGit(workspace);
  const { main } = git;
  const more = {
    PATH: path,
    TEST_DALBO_STORE_DIR: storeOf(main),
    DALBO_STORE: setStoreId(),
    CI: "",
  };
  const dalbo: StartRepo["dalbo"] = (at, command) => {
    const { vars, args } = readCommand(command);
    const relay = args[0] === "slice" || args[0] === "slices" ? ["--relay", world.relay] : [];
    return dalboAt(BIN, at, [...args, ...relay], { ...more, ...vars });
  };
  const store = world.initStore().replace(rootOf(world.folder), rootOf(main));
  const ran = await dalbo(main, commandSchema.parse(`pnpm dalbo init ${store} --author devalbo`));
  passed(ran);
  const startIn = await realpath(tempFolder("dalbo-start-in-"));
  return {
    ...git,
    folder: filePathSchema.parse(join(startIn, "folder")),
    dalbo,
    typed: typedIn(envIn(main, more)),
  };
};
