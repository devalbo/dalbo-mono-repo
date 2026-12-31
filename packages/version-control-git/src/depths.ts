import { blobSchema } from "dalbo-facts";
import { type Depths, programSaidSchema } from "dalbo-version-control";
import { onward, readAs } from "./answering.ts";
import { asCommitted, outputOf, type Runner } from "./runner.ts";

/** What git answers in a way of its own (slice-066). The commit a folder is at by git's own files is `./node`'s, since it reads them. */

export const hashOf =
  ({ run }: Runner): Depths["hashOf"] =>
  async (cwd, text) => {
    const input = programSaidSchema.parse(text);
    const asked = await run(cwd, input, ["hash-object", "--stdin"]);
    return readAs(onward(asked, outputOf), (hash) => blobSchema.parse(hash));
  };

/**
 * Each commit that changes how often a file has the words, on every side of a merge and in what a merge itself brought. `-s`, or each patch
 * would be printed whole; the first commit's files are looked in too, whatever a person's `log.showRoot` says.
 */
const EVER = [
  "-c",
  "log.showRoot=true",
  "log",
  "-s",
  "--format=%H",
  "--no-show-signature",
  "--full-history",
  "--diff-merges=separate",
  "--no-follow",
  "--no-renames",
  "--no-relative",
  "--no-ext-diff",
  "--no-textconv",
];

export const everHeld = (runner: Runner): Depths["everHeld"] => {
  const { git } = asCommitted(runner);
  return async (cwd, { upTo, path, words }) => {
    const found = await git(cwd, ...EVER, `-S${words}`, upTo, "--", `:(top,literal)${path}`);
    return readAs(found, (commits) => commits !== "");
  };
};
