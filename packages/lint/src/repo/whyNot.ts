import { type ShownWords, shownWords } from "dalbo-brands";
import type { CommitUnknown, Failed } from "dalbo-version-control";

/** Why version control had no answer, in words: its own, or which commit isn't here (slice-057o). */
export const whyNot = (came: Failed | CommitUnknown): ShownWords =>
  came.is === "failed" ? came.said : shownWords(`no commit ${came.commit} here`);
