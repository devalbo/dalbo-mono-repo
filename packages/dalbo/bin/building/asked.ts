import { shownWords } from "dalbo-brands";
import { gitCodeByHand } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { builtFromOf } from "#src/workspace/shipped/made.ts";
import { type Begun, LOCKFILE, now, PACKAGE, refuse } from "./places.ts";

/** What git's asked as a build begins: its commit, and whether what's built is what landed (slice-045b, Design 9). */

/** The lockfile's own changes: it says which libraries a build is for, and none of dalbo's folders holds it. */
const lockfileCommitted = async (): Promise<boolean> => {
  const args = ["status", "--porcelain", "--", `:(top)${LOCKFILE}`];
  const typed = args.map((arg) => toolArgSchema.parse(arg));
  const ran = await nodeProcesses.run(toolSchema.parse("git"), typed, PACKAGE);
  if (ran.code !== 0) refuse(shownWords(`git ${args.join(" ")} failed: ${ran.stderr}`));
  return ran.stdout === "";
};

/** Nothing asked of git here has words to print. */
const silent = (): void => {};

/** Asked once, as it begins. */
export const begun = async (): Promise<Begun> => {
  const code = gitCodeByHand(nodeProcesses, silent, (_style, words) => words);
  const landed = await code.landed(PACKAGE);
  const committed = await lockfileCommitted();
  const from =
    builtFromOf(landed, committed) ??
    refuse(shownWords("dalbo: a build says which commit it's from: build it in a git checkout"));
  const commit = await code.head(PACKAGE);
  return { commit, from, builtAt: now() };
};
