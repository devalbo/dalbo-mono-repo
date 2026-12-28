import { defaultBranded, sentence, wordOf } from "dalbo-brands";
import { z } from "zod";
import { measureValueSchema } from "dalbo-facts";
import { checkpointSubjectSchema } from "./checkpoint.contract.ts";

/** slice-033b's words, each with the data it means: what it prints. */

/** A commit as it's said: its first eight digits. */
export const shortCommitSchema = defaultBranded(
  "ShortCommit",
  z.string().regex(/^[0-9a-f]{8}$/u, "a commit is said by its first 8 hex digits"),
).schema();

const count = wordOf(measureValueSchema);
const subject = checkpointSubjectSchema;

export const COMMITTED_LINE = sentence(
  "dalbo: committed {commit} on records, files {files}: {subject…}",
  { commit: shortCommitSchema, files: count, subject },
);

export const RENDERED_LINE = sentence("dalbo: pages rendered again: {pages}", { pages: count });
