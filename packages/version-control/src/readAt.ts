import { type Commit, filePathSchema } from "dalbo-facts";
import type { z } from "zod";
import { EVERYWHERE } from "./everywhere.ts";
import type { WorkingFolder } from "./versionControl.contract.ts";

/** What a folder's files are at, for a checker's result and a run of checks: neither says anything of a commit alone where a file isn't as committed. */

/** What's asked of the folder for it. */
export type AsksTree = Pick<WorkingFolder, "at" | "changed">;
export interface TreeAt {
  readonly commit: Commit;
  /** A new file too, but not an ignored one. */
  readonly isChanged: boolean;
}
/** `dalbo-brands` prints it in each checker's `--json`, and is under this package, so it's handed this (slices 023h and 066a). */
export const readAtOf =
  (folder: AsksTree) =>
  async (root: z.input<typeof filePathSchema>): Promise<TreeAt> => {
    const cwd = filePathSchema.parse(root);
    const [commit, changed] = await Promise.all([folder.at(cwd), folder.changed(cwd, EVERYWHERE)]);
    return { commit, isChanged: changed.length > 0 };
  };
