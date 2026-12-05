import { dirname, join } from "node:path";
import { z } from "zod";
import type { Context } from "../adapters/ports.ts";
import { repoSchema } from "../facts/coordSchema.ts";
import { type PackageManifest, packageManifestSchema } from "../schemas/policy.ts";
import { moonProjectsSchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/** The workspace root: the nearest folder at or above `from` holding pnpm-workspace.yaml. */
export const findRoot = async (ctx: Context, from: string): Promise<string | undefined> => {
  let dir = from;
  for (;;) {
    if (await ctx.files.exists(join(dir, "pnpm-workspace.yaml"))) {
      return dir;
    }
    const up = dirname(dir);
    if (up === dir) {
      return undefined;
    }
    dir = up;
  }
};

/** A package's manifest, parsed; a bad `"check"` key is the package's mistake, reported by name. */
export const readManifest = async (
  ctx: Context,
  dir: string,
): Promise<CommandResult<PackageManifest>> => {
  const path = join(dir, "package.json");
  let value: unknown;
  try {
    value = JSON.parse(await ctx.files.readText(path));
  } catch (error) {
    return failed("MANIFEST_INVALID", `${path}: ${String(error)}`);
  }
  const parsed = packageManifestSchema.safeParse(value);
  return parsed.success
    ? succeeded(parsed.data)
    : failed("MANIFEST_INVALID", `${path}: ${parsed.error.message}`);
};

export interface Project {
  readonly id: string;
  readonly root: string;
}

/** Every moon project and where it lives, from `moon query projects`. */
export const listProjects = async (ctx: Context, root: string): Promise<readonly Project[]> => {
  const output = await ctx.processes.run(
    join(root, "node_modules", ".bin", "moon"),
    ["query", "projects"],
    root,
  );
  if (output.code !== 0) {
    throw new Error(`dalbo: moon query projects failed: ${output.stderr.trim()}`);
  }
  return parseReport(moonProjectsSchema, output.stdout, "moon's project list").projects;
};

const rootManifestSchema = z.looseObject({ name: z.string().optional() });

/**
 * The repo's moniker, which every fact about the repo carries: the root package.json's `name`, the
 * same in every clone and worktree. A repo without one (or with a name that isn't a moniker) is
 * named by the start of its first commit, as its store's folder is.
 */
export const repoOf = async (ctx: Context, root: string): Promise<string> => {
  const path = join(root, "package.json");
  if (await ctx.files.exists(path)) {
    const manifest = rootManifestSchema.safeParse(JSON.parse(await ctx.files.readText(path)));
    const name = repoSchema.safeParse(manifest.success ? manifest.data.name : undefined);
    if (name.success) {
      return name.data;
    }
  }
  return (await ctx.git.rootCommit(root)).slice(0, 12);
};
