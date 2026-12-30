import type { RunMoving } from "#src/moving.contract.ts";
import { pathOf, projectAt } from "#src/workspace/project.ts";
import { askedWrongly } from "./askedWrongly.ts";
import { renameRun } from "./renameRun.ts";
import { unreadableIn } from "./unreadable.ts";

/** One run of `move` or `rename`: every file it would change is looked at, and git asked of them all, before the first is saved (slice-064b). */
export const runMoving: RunMoving = (asked, saving, around) => {
  if (asked.codemod === "move") return Promise.resolve(askedWrongly("move isn't built yet"));
  const project = projectAt(around.root);
  const files = unreadableIn(project).map((file) => pathOf(around.root, file));
  return files.length > 0
    ? Promise.resolve({ refused: "unreadable", files })
    : renameRun(project, { asked, saving, around });
};
