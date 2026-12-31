import { shownWords } from "dalbo-brands";
import { readFileSync } from "node:fs";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { nodeFiles } from "#src/adapters/node/files.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { gitAsked } from "#src/adapters/git/git.ts";
import { landedBy } from "#src/workspace/shipped/landed.ts";
import { archivedAt, builtFromOf, saysCommit } from "#src/workspace/shipped/made.ts";
import { type Begun, inside, LOCKFILE, now, PACKAGE, refuse, ROOT } from "./places.ts";

/** What's asked of version control as a build begins: its commit, and whether what's built is what landed (slice-045b, Design 9). */

const asks = gitAsked(nodeProcesses);

/** The lockfile's own changes: it says which libraries a build is for, and none of dalbo's folders holds it. */
const lockfileCommitted = async (): Promise<boolean> => {
  const within = [filePathSchema.parse(LOCKFILE)];
  const changed = await asks.workingFolder.changed(PACKAGE, {
    within,
    but: [],
    ignoredToo: false,
  });
  return changed.length === 0;
};

const NOBODY = shownWords("dalbo: a build says which commit it's from: build it in a git checkout");
const FILLED_IN = shownWords(
  "dalbo: packages/dalbo/archived.txt names a commit, and only git's archive may: git checkout packages/dalbo/archived.txt",
);

const fromGit = async (): Promise<Begun> => {
  const landed = await landedBy(asks, nodeFiles)(PACKAGE);
  const committed = await lockfileCommitted();
  const from = builtFromOf(landed, committed) ?? refuse(NOBODY);
  const commit = await asks.workingFolder.at(PACKAGE);
  return { commit, from, builtAt: now() };
};

/** Asked once, as it begins. */
export const begun = async (): Promise<Begun> => {
  const text = readFileSync(inside(PACKAGE, "archived.txt"), "utf8");
  const top = await asks.workingFolder.top(PACKAGE);
  const root = await nodeFiles.realPath(ROOT);
  const says = saysCommit(archivedAt(fileTextSchema.parse(text)), top, root);
  switch (says.is) {
    case "archive":
      return { commit: says.commit, from: "archived", builtAt: now() };
    case "checkout":
      return fromGit();
    case "filled-in-here":
      return refuse(FILLED_IN);
    case "nobody":
      return refuse(NOBODY);
  }
};

/** Whether this is the repo's main checkout, and not a worktree of it. */
export const isMainCheckout = async (): Promise<boolean> => {
  const [trees, root] = await Promise.all([
    asks.startLooks.worktrees(ROOT),
    nodeFiles.realPath(ROOT),
  ]);
  return trees.some(({ folder, main }) => main && folder === root);
};
