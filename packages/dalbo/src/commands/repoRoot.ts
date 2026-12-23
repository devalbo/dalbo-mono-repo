import { dirname, join } from "node:path";
import { z } from "zod";
import { type Context } from "../adapters/ports.ts";
import { type FilePath, type FileText, filePathSchema } from "../facts/basics/paths.ts";
import { type Repo, repoSchema } from "../facts/sliceSchema.ts";

/** The workspace root: the nearest folder at or above `from` holding pnpm-workspace.yaml. */
export const findRoot = async (ctx: Context, from: FilePath): Promise<FilePath | null> => {
  let folder = from;
  for (;;) {
    if (await ctx.files.exists(filePathSchema.parse(join(folder, "pnpm-workspace.yaml")))) {
      return folder;
    }
    const up = filePathSchema.parse(dirname(folder));
    if (up === folder) {
      return null;
    }
    folder = up;
  }
};

/** A root package.json with a name that's a moniker; anything else in it is its own business. */
const namedManifestSchema = z.looseObject({ name: repoSchema });

/** Text that's JSON, as a value; null when it isn't. */
const jsonOf = (text: FileText): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/**
 * The repo's moniker, which every fact about the repo carries: the root package.json's `name`, the
 * same in every clone and worktree. A repo without one (or with a name that isn't a moniker) is
 * named by the start of its first commit, as its store's folder is.
 */
export const repoOf = async (ctx: Context, root: FilePath): Promise<Repo> => {
  const path = filePathSchema.parse(join(root, "package.json"));
  if (await ctx.files.exists(path)) {
    const manifest = namedManifestSchema.safeParse(jsonOf(await ctx.files.readText(path)));
    if (manifest.success) {
      return manifest.data.name;
    }
  }
  return repoSchema.parse((await ctx.code.repoIdentity(root)).slice(0, 12));
};
