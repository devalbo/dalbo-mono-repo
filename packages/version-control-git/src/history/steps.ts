import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { type History, messageFreeTextSchema, type Said, type Step } from "dalbo-version-control";
import { readAs } from "#src/answering.ts";
import type { Runner } from "#src/runner.ts";

/**
 * Commits with all they say, by `git log`, each as it is whatever a person's git is set to: `log.showSignature` prints among them, and
 * `i18n.logOutputEncoding` can spoil the lot (cl-rv1/519#1). No message and no name can hold the NUL between them.
 */

const LOG = ["log", "-z", "--no-show-signature", "--encoding=UTF-8"];

const commitSaid = (each: ReturnType<typeof String.raw>): Said => {
  const end = each.indexOf("\n");
  return {
    commit: commitSchema.parse(each.slice(0, end)),
    message: messageFreeTextSchema.parse(each.slice(end + 1)),
  };
};

/** What `to` has and `from` hasn't, newest first. */
export const saidBetween =
  ({ printed }: Runner): History["said"] =>
  async (cwd, from, to) => {
    const asked = [...LOG, "--format=%H%n%B", `${from}..${to}`, "--"];
    const logged = await printed(cwd, null, asked);
    return readAs(logged, (said) =>
      said
        .split("\0")
        .filter((each) => each !== "")
        .map((each) => commitSaid(each)),
    );
  };

/** Each merge as what it brought to the line it's on, and the first commit as all its files; every file from the top, a submodule that moved too, whatever a person's git, or the repo's `.gitmodules`, is set to. */
const STEPS = [
  "-c",
  "log.showRoot=true",
  ...LOG,
  "--first-parent",
  "--diff-merges=first-parent",
  "--no-renames",
  "--no-relative",
  "--ignore-submodules=none",
  "--name-only",
];
/** Before each commit's own words: git never gives a file's name with a `/` first, and what's said has a space before it, so nothing else begins so. */
const FORMAT = "--format=%x00/%H %P%x00 %B%x00";

const stepOf = (record: ReturnType<typeof String.raw>): Step => {
  const [commits = "", said = "", ...names] = record.split("\0").filter((each) => each !== "");
  const [commit, ...parents] = commits.split(" ").filter((each) => each !== "");
  return {
    commit: commitSchema.parse(commit),
    parents: parents.map((parent) => commitSchema.parse(parent)),
    message: messageFreeTextSchema.parse(said.slice(" ".length)),
    files: names.map((name, at): FilePath =>
      filePathSchema.parse(at === 0 ? name.replace("\n", "") : name),
    ),
  };
};

/** This folder's own line, newest first. */
export const stepsSince =
  ({ printed }: Runner): History["steps"] =>
  async (cwd, since) => {
    const range = since === null ? "HEAD" : `${since}..HEAD`;
    const logged = await printed(cwd, null, [...STEPS, FORMAT, range, "--"]);
    return readAs(logged, (said) => {
      const [, ...records] = said.split("\0/");
      return records.map((record) => stepOf(record));
    });
  };
