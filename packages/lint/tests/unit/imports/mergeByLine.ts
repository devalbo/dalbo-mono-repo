import { fileTextSchema } from "dalbo-limits";
import { answers } from "dalbo-version-control/shared-test";
import type { Settle } from "#src/imports/importsByName.contract.ts";

/**
 * git's `merge-file` stood in (slice-051), for versions of as many lines each: a line only one side changed is that side's, one both changed alike is
 * theirs too, and one they changed two ways is marked as git marks it.
 */

type MergeFile = Parameters<Settle>[1];

export const mergeByLine: MergeFile = (ours, base, theirs) => {
  const [was, their] = [base.split("\n"), theirs.split("\n")];
  const lines = ours.split("\n").map((mine, at) => {
    const [before, other] = [was[at], their[at]];
    if (mine === other || other === before) return { clean: true, text: mine };
    if (mine === before) return { clean: true, text: other ?? "" };
    return { clean: false, text: `<<<<<<< ours\n${mine}\n=======\n${other ?? ""}\n>>>>>>> theirs` };
  });
  return answers({
    is: lines.every(({ clean }) => clean) ? "settled" : "still-in-conflict",
    text: fileTextSchema.parse(lines.map(({ text }) => text).join("\n")),
  });
};
