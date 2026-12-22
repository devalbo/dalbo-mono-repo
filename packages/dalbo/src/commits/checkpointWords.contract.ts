import { defaultBranded, type Inferred, orNone, sentence, wordOf } from "dalbo-brands";
import { z } from "zod";
import { branchNameSchema, measureValueSchema, sliceIdSchema } from "../facts/kinds/brands.ts";
import {
  checkpointPathSchema,
  checkpointSubjectSchema,
  gitWordsSchema,
} from "./checkpoint.contract.ts";

/** slice-033b's words, each with the data it means: its step sentences, and what it prints. */

/** A commit as it's said: its first eight digits. */
export const shortCommitSchema = defaultBranded(
  "ShortCommit",
  z.string().regex(/^[0-9a-f]{8}$/u, "a commit is said by its first 8 hex digits"),
).schema();
export type ShortCommit = Inferred<typeof shortCommitSchema>;

/** A dalbo command as a step types it. */
export const typedCommandSchema = defaultBranded("TypedCommand", z.string().min(1)).schema();

const count = wordOf(measureValueSchema);
const path = checkpointPathSchema;
const subject = checkpointSubjectSchema;

export const COMMITTED_LINE = sentence(
  "dalbo: committed {commit} on records, files {files}: {subject…}",
  { commit: shortCommitSchema, files: count, subject },
);

export const RENDERED_LINE = sentence("dalbo: pages rendered again: {pages}", { pages: count });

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
} as const;
