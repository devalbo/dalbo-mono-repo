import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { folderPathSchema, type RepoPath } from "dalbo-limits";
import { codemodCommand } from "../src/cli/command.ts";
import { toldByStatus } from "../src/cli/committed.ts";

/** `pnpm codemod <name> --under <folder> [--write]` (slice-064a, src/cli/). */

const ROOT = folderPathSchema.parse(join(import.meta.dirname, "..", "..", ".."));

const notCommitted = (files: readonly RepoPath[]): Promise<readonly RepoPath[]> => {
  const asked = ["status", "--porcelain", "-z", "--no-renames", "--untracked-files=all"];
  const { status, stdout, stderr } = spawnSync("git", [...asked, "--ignored", "--", ...files], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return status === 0
    ? Promise.resolve(toldByStatus(stdout))
    : Promise.reject(new Error(`git couldn't say what's committed: ${stderr}`));
};

/** What was saved stays saved where it can't be formatted, and that's said. */
const format = (files: readonly RepoPath[]): Promise<void> => {
  const { status } = spawnSync(
    join(ROOT, "node_modules", ".bin", "oxfmt"),
    ["-c", ".oxfmtrc.json", ...files],
    { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] },
  );
  if (status !== 0) console.error("codemod: saved, but oxfmt couldn't format what was changed");
  return Promise.resolve();
};

try {
  const { lines, exit } = await codemodCommand(process.argv.slice(2), {
    root: ROOT,
    notCommitted,
    format,
  });
  const say = exit === 0 ? console.log : console.error;
  for (const line of lines) say(line);
  process.exitCode = exit;
} catch (error) {
  console.error(`codemod: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
}
