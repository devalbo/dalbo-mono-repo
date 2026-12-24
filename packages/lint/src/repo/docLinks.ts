/** From bfg-mono-repo's tooling/scripts/src/docs/docLinks.ts at 7ce6e0de0. */
import { matchesGlob } from "node:path";
import type { Command, CommandResult, Runner } from "#src/release/runner.ts";

/**
 * `pnpm docs:links` (docs/repo-migration.md, decision 9). linkinator doesn't expand globs itself,
 * so this lists the files; web URLs are left to `pnpm release`, and the imported copies wait for
 * phase 2 to rewrite their links into the old repos. The files are the ones git knows, tracked or
 * new and not ignored: a gitignored file is someone's local copy (docs/roadmap-status.md), whose
 * links to work on other branches would fail a branch that never touched it.
 */

const MARKDOWN = [
  "*.md",
  "docs/**/*.md",
  "packages/**/*.md",
  "games/**/*.md",
  "tooling/**/*.md",
  "sites/**/*.md",
];

/**
 * Every web URL is skipped, a dev server's on `localhost` too, so the check never needs one up (the
 * user, 2026-11-10: "Skip localhost; keep 127.0.0.1"). `127.0.0.1:` stays checked: linkinator
 * serves the files themselves from there, on a port of its own choosing, so skipping it would skip
 * every link within the repo and pass with none checked. A doc writes a dev server as `localhost`.
 */
const SKIPPED = [String.raw`^https?://(?!127\.0\.0\.1:)`, "/imported/"];

/** Every file git knows in the repo: tracked, and new ones its ignore rules don't leave out. */
const GIT_FILES: Command = {
  program: "git",
  args: ["ls-files", "--cached", "--others", "--exclude-standard"],
};

/** The Markdown to check, or git's own answer when it couldn't list the files. */
type MarkdownFiles =
  | { readonly kind: "listed"; readonly files: readonly string[] }
  | { readonly kind: "unlisted"; readonly git: CommandResult };

const checked = (path: string): boolean =>
  MARKDOWN.some((glob) => matchesGlob(path, glob)) &&
  !path.includes("node_modules") &&
  !path.startsWith("docs/imported");

const markdownFiles = (run: Runner): MarkdownFiles => {
  const listed = run(GIT_FILES);
  return listed.status === 0
    ? { kind: "listed", files: listed.stdout.split("\n").filter((path) => checked(path)) }
    : { kind: "unlisted", git: listed };
};

const linkinatorArguments = (files: readonly string[]): readonly string[] => [
  ...files,
  "--markdown",
  "--recurse",
  "--check-fragments",
  ...SKIPPED.flatMap((skip) => ["--skip", skip]),
];

export type { MarkdownFiles };
export { GIT_FILES, markdownFiles, linkinatorArguments };
