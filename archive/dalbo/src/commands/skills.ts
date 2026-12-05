import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Context } from "../adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot } from "./workspace.ts";

/**
 * The Claude Code skills dalbo ships (design/008, decided in 010): each a `skills/<name>/SKILL.md` in
 * dalbo's package, linked into a repo's `.claude/skills/` so its agents can load it.
 */
export const SKILLS = ["dalbo-init"] as const;

/** dalbo's own skills folder, beside its `src/`. */
export const SKILLS_DIR = fileURLToPath(new URL("../../skills/", import.meta.url));

/** What `dalbo skills install` did: the skills it linked, and those already there. */
export interface Installed {
  readonly linked: readonly string[];
  readonly already: readonly string[];
  readonly into: string;
}

/**
 * `dalbo skills install`: links each of dalbo's skills into the repo's `.claude/skills/`, by a path
 * relative to it, leaving any already there as they are. It writes files, never git.
 */
export const installSkills = async (
  ctx: Context,
  from: string,
  skillsDir: string = SKILLS_DIR,
): Promise<CommandResult<Installed>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const into = join(root, ".claude", "skills");
  const linked: string[] = [];
  const already: string[] = [];
  for (const name of SKILLS) {
    const path = join(into, name);
    if (await ctx.files.exists(path)) {
      already.push(name);
      continue;
    }
    await ctx.files.link(relative(into, join(skillsDir, name)), path);
    linked.push(name);
  }
  return succeeded({ linked, already, into });
};
