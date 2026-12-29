import { spawn } from "node:child_process";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import { delimiter, join } from "node:path";
import { Given, type DocString, When } from "quickpickle";
import { toolOutputSchema } from "#src/adapters/ports.ts";
import type { FilePath } from "dalbo-facts";
import { z } from "zod";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { freshFolder, type RealRun } from "#tests/helpers/realDalbo.ts";
import { reading, wordsOf } from "./reading.ts";

/**
 * The commit-msg hook's steps (slice-029, Design 2): the message written in the scenario's folder,
 * whether a merge, cherry-pick or revert is in progress a stand-in git's (`rev-parse --verify --quiet`,
 * each answered from the scenario's folder, there or not), and `bin/commitMsg.ts` run there, the stand-in
 * first on its PATH, never real git.
 */

const BIN = join(import.meta.dirname, "..", "..", "..", "bin", "commitMsg.ts");
const MESSAGE = "COMMIT_EDITMSG";

/** What the stand-in answers: a merge, cherry-pick or revert in progress, none, or git failing. */
type GitSays = "merging" | "not merging" | "fails";
const says = new WeakMap<Scenario, GitSays>();

const STAND_IN = String.raw`
import { existsSync, readFileSync } from "node:fs";
const fails = process.argv[2] === "fails";
const [verb, ...rest] = process.argv.slice(3);
const asked = /^(MERGE_HEAD|CHERRY_PICK_HEAD|REVERT_HEAD)\^\{commit\}$/.exec(rest[2] ?? "");
if (fails || verb !== "rev-parse" || rest.slice(0, 2).join(" ") !== "--verify --quiet" || asked === null || rest.length > 3) {
  process.stderr.write("fatal: not a git repository\n");
  process.exit(128);
}
const file = ".git/" + asked[1];
if (!existsSync(file)) process.exit(1);
process.stdout.write(readFileSync(file, "utf8"));
`;

/** A folder holding the stand-in, as `git`, answering as `gitSays`: put first on the PATH. */
const standIn = async (gitSays: GitSays): Promise<FilePath> => {
  const folder = await freshFolder();
  await writeFile(join(folder, "git.mjs"), STAND_IN);
  const git = join(folder, "git");
  await writeFile(
    git,
    `#!/bin/sh\nexec "${process.execPath}" "${join(folder, "git.mjs")}" ${gitSays === "fails" ? "fails" : "answers"} "$@"\n`,
  );
  await chmod(git, 0o755);
  return folder;
};

Given("a merge is in progress", async (world: Scenario) => {
  says.set(world, "merging");
  await mkdir(world.path(".git"), { recursive: true });
  await writeFile(world.path(".git/MERGE_HEAD"), "1234567890abcdef1234567890abcdef12345678\n");
});

Given(
  /^an? (cherry-pick|revert) is in progress$/u,
  reading(wordsOf([z.enum(["cherry-pick", "revert"])]), async (world, what) => {
    says.set(world, "merging");
    await mkdir(world.path(".git"), { recursive: true });
    await writeFile(
      world.path(`.git/${what === "revert" ? "REVERT_HEAD" : "CHERRY_PICK_HEAD"}`),
      "1234567890abcdef1234567890abcdef12345678\n",
    );
  }),
);

Given("no merge is in progress", async (world: Scenario) => {
  says.set(world, "not merging");
  await mkdir(world.path(".git"), { recursive: true });
});

Given("git can't say where the repo is", (world: Scenario) => {
  says.set(world, "fails");
  return Promise.resolve();
});

Given("the commit's message is:", async (world: Scenario, message: DocString) => {
  await writeFile(world.path(MESSAGE), `${message.toString()}\n`);
});

When("commitMsg runs on the message", async (world: Scenario) => {
  const gitIn = await standIn(says.get(world) ?? "not merging");
  const child = spawn(process.execPath, [BIN, MESSAGE], {
    cwd: world.folder,
    env: {
      ...process.env,
      NO_COLOR: "1",
      PATH: `${gitIn}${delimiter}${process.env["PATH"] ?? ""}`,
    },
  });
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
  world.ranAlready({
    code,
    stdout: toolOutputSchema.parse(stdout),
    stderr: toolOutputSchema.parse(stderr),
  });
});
