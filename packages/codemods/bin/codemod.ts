import { spawnSync } from "node:child_process";
import { link } from "node:fs/promises";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { folderPathSchema, type RepoPath, repoPathSchema } from "dalbo-limits";
import { codemodCommand } from "#src/cli/command.ts";
import { aloneIn } from "#src/run/alone.ts";
import type { Answer } from "dalbo-version-control";
import { folder } from "./versions.ts";

/** `pnpm codemod <name> --under <folder> [--write]` (slice-064a, src/cli/), and `move` and `rename` (slice-064b). */

const ROOT = folderPathSchema.parse(join(import.meta.dirname, "..", "..", ".."));
const ROOT_PATH = filePathSchema.parse(ROOT);

const inRepo = (files: Answer<readonly FilePath[]>): Answer<readonly RepoPath[]> =>
  files.is === "failed"
    ? files
    : { is: "answered", answer: files.answer.map((file) => repoPathSchema.parse(file)) };

/** One that's ignored or not known there is told of too: it couldn't be had back. */
const notCommitted = async (files: readonly RepoPath[]): Promise<Answer<readonly RepoPath[]>> => {
  const within = files.map((file) => filePathSchema.parse(file));
  const changed = await folder.changed(ROOT_PATH, { within, but: [], ignoredToo: true });
  return inRepo(changed);
};

const allFiles = async (): Promise<Answer<readonly RepoPath[]>> => {
  const all = await folder.files(ROOT_PATH);
  return inRepo(all);
};
const keeps = (file: RepoPath) => folder.keeps(ROOT_PATH, filePathSchema.parse(file));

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
    files: allFiles,
    keeps,
    alone: aloneIn(ROOT, link),
  });
  const say = exit === 0 ? console.log : console.error;
  for (const line of lines) say(line);
  process.exitCode = exit;
} catch (error) {
  console.error(`codemod: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
}
