import { spawnSync } from "node:child_process";
import { shownWords } from "dalbo-brands";
import type { GitAt } from "#src/commitMessages/command.ts";
import { gitPrintedSchema } from "#src/commitMessages/onBranch.ts";

/** git, asked in a folder: what it printed, its exit 1, or why it couldn't say. For the checks that ask about commits (slices 023g, 047d). */
export const gitAt: GitAt = (root) => (words) => {
  const { status, stdout, stderr, error } = spawnSync("git", words, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  if (error !== undefined) return { kind: "failed", why: shownWords(error.message) };
  if (status === 0) return { kind: "printed", text: gitPrintedSchema.parse(stdout) };
  return status === 1
    ? { kind: "none" }
    : { kind: "failed", why: shownWords(stderr.trim() || `git ${words.join(" ")} failed`) };
};
