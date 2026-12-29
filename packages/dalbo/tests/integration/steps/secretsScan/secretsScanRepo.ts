import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { delimiter, join } from "node:path";
import { type FilePath, filePathSchema, type FileText } from "dalbo-facts";
import { type ToolArg, toolOutputSchema } from "#src/adapters/ports.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { type RealRun, storeOf } from "#tests/helpers/realDalbo.ts";
import { programTimed, timedAs, timesAsked } from "#tests/helpers/sets/programTimes.ts";
import { type GitName, standInGit } from "./standInGit.ts";

/**
 * A secrets scan scenario's repo (slice-024): what its files hold, git's list of them, the allow
 * list's rows; and `bin/scrubCheck.ts` run there, a stand-in git first on its PATH.
 */

const CHECK = join(import.meta.dirname, "..", "..", "..", "..", "bin", "scrubCheck.ts");
export const LIST = "secrets-scan-allowed.approved.json";
export const WHY = "a made-up value, for a test";
export const APPROVED = "devalbo, 2026-12-20: a test's words";

export interface Repo {
  /** Each file's text, by its name, as the scenario wrote it. */
  readonly texts: Map<FilePath, FileText>;
  readonly git: { tracked: GitName[]; added: GitName[]; ignored: GitName[]; lists: boolean };
  rows: unknown[];
}

const repos = new WeakMap<Scenario, Repo>();

export const repoOf = (world: Scenario): Repo => {
  const had = repos.get(world);
  if (had !== undefined) return had;
  const made: Repo = {
    texts: new Map(),
    git: { tracked: [], added: [], ignored: [], lists: true },
    rows: [],
  };
  repos.set(world, made);
  return made;
};

/** The allow list written from the scenario's rows. */
export const writeList = async (world: Scenario): Promise<void> => {
  await writeFile(world.path(LIST), JSON.stringify(repoOf(world).rows));
};

/** `node bin/scrubCheck.ts <args>` in the scenario's folder: how it exited, and what it said. */
export const runCheck = async (world: Scenario, args: readonly ToolArg[]): Promise<RealRun> => {
  const gitIn = await standInGit(repoOf(world).git);
  const child = programTimed(
    timedAs(filePathSchema.parse(CHECK), []),
    spawn(process.execPath, [CHECK, ...args], {
      cwd: world.folder,
      env: {
        ...process.env,
        NO_COLOR: "1",
        PATH: `${gitIn}${delimiter}${process.env["PATH"] ?? ""}`,
        // It opens no store: a test's is named so that it says its times, where they're asked for.
        TEST_DALBO_STORE_DIR: storeOf(world.folder),
        ...timesAsked(),
      },
    }),
  );
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk: Buffer) => {
    stdout += chunk.toString();
  });
  child.stderr.on("data", (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  const code = await new Promise<RealRun["code"]>((resolve) => {
    child.on("close", resolve);
  });
  return { code, stdout: toolOutputSchema.parse(stdout), stderr: toolOutputSchema.parse(stderr) };
};
