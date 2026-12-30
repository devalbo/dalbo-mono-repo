import type { RunMoving } from "#src/moving.contract.ts";
import { pathOf, projectAt } from "#src/workspace/project.ts";
import { moveRun } from "./moveRun.ts";
import { renameRun } from "./renameRun.ts";
import { unreadableIn } from "./unreadable.ts";

/** One run of `move` or `rename`: every file it would change is looked at, and git asked of them all, before the first is saved (slice-064b). */
export const runMoving: RunMoving = (asked, saving, around) => {
  const project = projectAt(around.root);
  const files = unreadableIn(project).map((file) => pathOf(around.root, file));
  if (files.length > 0) return Promise.resolve({ refused: "unreadable", files });
  return asked.codemod === "move"
    ? moveRun(project, { asked, saving }, around)
    : renameRun(project, { asked, saving, around });
};
