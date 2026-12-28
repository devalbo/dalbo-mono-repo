import { spawnSync } from "node:child_process";
import { renameSync, rmSync } from "node:fs";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { OWN_LIBRARIES } from "#src/workspace/shipped/builtHere.contract.ts";
import { inside, ROOT } from "./places.ts";

/** A build's own outside libraries, so nothing done to the repo's changes it (slice-045d, Design 7). */

const DEPLOY = [
  "--filter",
  "./packages/dalbo",
  "deploy",
  "--prod",
  "--offline",
  "--config.inject-workspace-packages=true",
];

/** Put in the build's folder, from pnpm's store alone; null, or what pnpm said where it couldn't. */
export const ownLibrariesIn = (out: FilePath): ShownWords | null => {
  // In the build's own folder, so it's on the same disk, and goes with it where this stops halfway.
  const deployed = inside(out, ".deployed");
  const ran = spawnSync("pnpm", [...DEPLOY, deployed], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, CI: "true" },
  });
  if (ran.status !== 0)
    return shownWords([ran.stdout, ran.stderr, ran.error?.message].join("\n").trim());
  renameSync(inside(deployed, "node_modules"), inside(out, OWN_LIBRARIES));
  rmSync(deployed, { recursive: true });
  return null;
};
