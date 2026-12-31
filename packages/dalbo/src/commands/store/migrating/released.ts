import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { BuiltFrom } from "#src/workspace/shipped/build.contract.ts";
import {
  filePathSchema,
  type RepoId,
  repoIdSchema,
  sharedBaseOf,
  type StoreFolder,
  whyOf,
} from "dalbo-facts";

/** Why a build isn't released, by where what it was built from stood; settled as it was built (slice-045b, Design 9). */
const NOT_FROM_WHAT_LANDED: Readonly<Record<Exclude<BuiltFrom, "archived">, ShownWords | null>> = {
  landed: null,
  "not-on-main": shownWords("it was built from a commit that hadn't landed on main"),
  uncommitted: shownWords("it was built with changes that weren't committed"),
};

/** dalbo's own repo. An archive can't say whether its commit landed: anywhere else that's whoever installs it to say, and here it isn't released (slice-078). */
const OURS = repoIdSchema.parse("a5e9d7879587");

const notReleased = (from: BuiltFrom, repo: RepoId): ShownWords | null => {
  if (from !== "archived") return NOT_FROM_WHAT_LANDED[from];
  return repo === OURS
    ? shownWords("it was built from an archive, which can't say whether it landed")
    : null;
};

/**
 * Why this dalbo mustn't bring the store at `folder` up, said for a refusal; null when it may
 * (slice-003a2c, Design 4). Asked only of the shared store, known by its folder, the one dalbo uses
 * with no variable set, whatever variable named it, each link followed. With
 * `TEST_DALBO_STORE_DIR` set the repo's id is never asked of git, so `repo` is null and neither is
 * this: the tests' rule holds. Git failing is never released, nor is a dalbo that can't say what it is.
 */
export const unreleasedOn = async (
  ctx: Context,
  folder: StoreFolder,
  repo: RepoId | null,
): Promise<ShownWords | null> => {
  if (repo === null) return null;
  const shared = filePathSchema.parse(join(sharedBaseOf(ctx.env.home), repo));
  const [real, sharedReal] = await Promise.all([
    ctx.files.realPath(filePathSchema.parse(folder)),
    ctx.files.realPath(shared),
  ]);
  if (real !== sharedReal) return null;
  const running = await ctx.itself.running(ctx.env.dalboFolder);
  if (running.kind === "built") return notReleased(running.build.from, repo);
  if (running.kind === "built-unknown")
    return shownWords(`it can't say which build it is: ${running.why}`);
  try {
    const landed = await ctx.itself.landed(ctx.env.dalboFolder);
    if (landed.is === "landed") return null;
    if (landed.is === "not-a-checkout")
      return shownWords("it's in no checkout, so nothing says what it is");
    return shownWords(
      landed.why === "commit"
        ? "its commit didn't land on main"
        : `it has changes not committed in ${landed.folder}`,
    );
  } catch (error) {
    return shownWords(`git couldn't say whether it is: ${whyOf(error)}`);
  }
};
