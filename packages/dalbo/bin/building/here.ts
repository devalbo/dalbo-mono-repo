import { rmSync, statSync } from "node:fs";
import { join } from "node:path";
import type { FilePath } from "dalbo-facts";
import type { CameOf } from "#src/workspace/shipped/builtHere.contract.ts";
import { landedEnough } from "#src/workspace/shipped/builds/judged.ts";
import { nameOf } from "#src/workspace/shipped/builds/kept.ts";
import { notUsed, putNameInUse } from "./list.ts";
import { ownLibrariesIn } from "./ownLibraries.ts";
import { begun } from "./asked.ts";
import { type Begun, DIST, inside, ROOT } from "./places.ts";
import { tried } from "./trial.ts";
import { madeWhole } from "./whole.ts";

/** `pnpm dalbo:build` with no folder named: a build made in `dist/` and put in use, or why not, and then nothing's changed (slice-045d, Design 1). */

/** Made, given its libraries and tried, in a folder of its own. */
const madeIn = async (folder: FilePath, from: Begun): Promise<CameOf> => {
  const made = await madeWhole(folder, from);
  if (made.is === "wrong") return notUsed(made.why);
  const said = ownLibrariesIn(folder);
  if (said !== null) return notUsed({ because: "own-libraries-not-put-in", said });
  const wrong = tried(folder, made.build);
  return wrong === null ? { is: "used", build: made.build, folder } : notUsed(wrong);
};

/** What stops a build whole, as code that can't be built, leaves nothing either. */
const madeOrGone = async (folder: FilePath, from: Begun): Promise<CameOf> => {
  try {
    return await madeIn(folder, from);
  } catch (error) {
    rmSync(folder, { recursive: true, force: true });
    throw error;
  }
};

/** A worktree's `.git` is a file; the main checkout's, a folder. */
const where = (): Parameters<typeof landedEnough>[0] =>
  statSync(join(ROOT, ".git")).isDirectory() ? "main checkout" : "worktree";

export const builtHere = async (): Promise<CameOf> => {
  const from = await begun();
  const early = landedEnough(where(), from.from);
  if (early !== null) return notUsed(early);
  const name = nameOf(from);
  const folder = inside(DIST, name);
  const came = await madeOrGone(folder, from);
  // Nobody ever ran one that isn't used.
  if (came.is === "used") putNameInUse(name);
  else rmSync(folder, { recursive: true, force: true });
  return came;
};
