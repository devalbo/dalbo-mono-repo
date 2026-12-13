import { join } from "node:path";
import { type Context, type FilePath, filePathSchema } from "../../adapters/ports.ts";
import type { RepoId, StoreFolder } from "../../facts/storeWhere.ts";
import { whyOf } from "../../facts/storeWriteError.ts";

/** Where the stores are kept with no variable set: `~/.local/share/dalbo`. */
export const sharedBaseOf = (home: FilePath): FilePath =>
  filePathSchema.parse(join(home, ".local", "share", "dalbo"));

/**
 * Why this dalbo mustn't bring the store at `folder` up, said for a refusal; null when it may
 * (slice-003a2c, Design 4). Asked only of the shared store, known by its folder, the one dalbo uses
 * with no variable set, whatever variable named it, each link followed. With
 * `TEST_DALBO_STORE_DIR` set the repo's id is never asked of git, so `repo` is null and neither is
 * this: the tests' rule holds. Git failing is never released.
 */
export const unreleasedOn = async (
  ctx: Context,
  folder: StoreFolder,
  repo: RepoId | null,
): Promise<string | null> => {
  if (repo === null) return null;
  const shared = filePathSchema.parse(join(sharedBaseOf(ctx.env.home), repo));
  const [real, sharedReal] = await Promise.all([
    ctx.files.realPath(filePathSchema.parse(folder)),
    ctx.files.realPath(shared),
  ]);
  if (real !== sharedReal) return null;
  try {
    const landed = await ctx.code.landed(ctx.env.dalboFolder);
    if (landed.is !== "not-landed") return null;
    return landed.why === "commit"
      ? "its commit didn't land on main"
      : "it has changes not committed under packages/dalbo";
  } catch (error) {
    return `git couldn't say whether it is: ${whyOf(error)}`;
  }
};
