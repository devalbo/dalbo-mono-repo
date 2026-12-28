import { defaultBranded, orNone, sentence } from "dalbo-brands";
import { z } from "zod";
import { branchNameSchema, sliceIdSchema } from "dalbo-facts";
import {
  checkpointPathSchema as path,
  checkpointSubjectSchema as subject,
  gitWordsSchema,
} from "#src/commits/checkpoint.contract.ts";

/** A dalbo command as a step types it. */
const typedCommandSchema = defaultBranded("TypedCommand", z.string().min(1)).schema();

/** slice-033b's step sentences, each with the data it means. */

export const CHECKPOINT_SENTENCES = {
  branch: sentence("the records are on {branch…}", {
    branch: orNone(branchNameSchema, "no branch"),
  }),
  merging: sentence("the records have a merge under way", {}),
  file: sentence("{path…} has been {how}", {
    path,
    how: z.enum(["changed", "removed", "staged by hand"]),
  }),
  busy: sentence("another git is using the records", {}),
  hook: sentence('the hook refuses every commit, saying "{words…}"', { words: gitWordsSchema }),
  between: sentence("{path…} is staged by hand as the checkpoint commits", { path }),
  made: sentence('one commit is made, "{subject…}"', { subject }),
  notMade: sentence("no commit is made", {}),
  inCommit: sentence("the commit {has} {path…}", { has: z.enum(["has", "hasn't"]), path }),
  added: sentence("{slice} is added as the checkpoint commits", { slice: sliceIdSchema }),
  heldPartway: sentence('I run "{command…}" while a write is held partway', {
    command: typedCommandSchema,
  }),
  holds: sentence("the commit holds {slice}", { slice: sliceIdSchema }),
  holdsNothing: sentence("the commit holds nothing of {slice}", { slice: sliceIdSchema }),
  whole: sentence("every log and every page is in the commit", {}),
  unstaged: sentence("nothing is staged", {}),
  stillStaged: sentence("{path…} is still staged", { path }),
};
