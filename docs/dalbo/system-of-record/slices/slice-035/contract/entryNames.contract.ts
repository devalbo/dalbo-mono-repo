import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { docLocationSchema, sliceIdSchema } from "dalbo-facts";

/**
 * Goes in `packages/dalbo/src/sliks/entries/`.
 *
 * What an entry's line names: a message, a finding, a file.
 */

/** A message's name: `cl-rp1/289`. */
export const messageRefSchema = defaultBranded(
  "MessageRef",
  z.string().regex(/^[a-z0-9][a-z0-9-]{0,30}\/[1-9]\d*$/u, "a message is <agent>/<N>"),
).schema();
export type MessageRef = Inferred<typeof messageRefSchema>;

/** A finding's name: `cl-rp1/289#1`; or `#1`, this message's own. A page always shows it whole. */
export const findingRefSchema = defaultBranded(
  "FindingRef",
  z
    .string()
    .regex(
      /^(?:[a-z0-9][a-z0-9-]{0,30}\/[1-9]\d*)?#[1-9]\d*$/u,
      "a finding is <agent>/<N>#<n>, or #<n>",
    ),
).schema();
export type FindingRef = Inferred<typeof findingRefSchema>;

/**
 * `slice-033.build` and `slice-033/joined`, a part joined on wrongly; `cl-rp1/289` and `cl-rp1/289#1`, a message
 * (cl-rv1/376#6). A part is any word now, so after a dot, four letters or fewer is an ending: `slice-033.md` is a file.
 */
type Path = Inferred<typeof docLocationSchema>;
const isSliceAndPart = (path: Path): boolean => {
  const at = /^(?<slice>slice-[^./]+)(?:\/[a-z0-9-]+|\.[a-z0-9-]{5,})$/u.exec(path);
  return sliceIdSchema.safeParse(at?.groups?.["slice"]).success;
};
const isMessage = (path: Path): boolean =>
  messageRefSchema.safeParse(path.replace(/#\d+$/u, "")).success;
/**
 * A file as an entry names it: one word, with a `/` or an ending, `./LICENSE` where it has neither. A slice, or a
 * bare word, is never one, so a part left out isn't read as a document (cl-rp1/294#1, cl-rv1/374#1).
 */
export const file = docLocationSchema.refine(
  (path) =>
    !/\s/u.test(path) &&
    /\/|\.\w+$/u.test(path) &&
    !isSliceAndPart(path) &&
    !isMessage(path) &&
    !sliceIdSchema.safeParse(path).success,
  "a file in an entry has a / or an ending, and no space; a slice has its part after it",
);
