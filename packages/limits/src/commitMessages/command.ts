import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import type { Argv, CheckReport } from "#src/report.ts";
import type { AsksCommits } from "./commitMessages.contract.ts";
import { messagesJudged } from "./judge.ts";
import { commitsOnBranch } from "./onBranch.ts";

/**
 * commit-messages, `node packages/limits/bin/commitMessages.ts [<root>]` (slice-023g): every commit's message on this
 * branch is its subject alone. The `commit-msg` hook says so as it's made; this is for what got past it.
 */

export const USAGE = shownWords(
  "usage: node packages/limits/bin/commitMessages.ts [<root>] [--json]",
);

/** Judged, or version control couldn't say, which never passes. */
export type MessagesRun =
  | { readonly kind: "judged"; readonly report: CheckReport }
  | { readonly kind: "unable"; readonly why: ShownWords };

export const commitMessagesRun = async (argv: Argv, asks: AsksCommits): Promise<MessagesRun> => {
  if (argv.length > 1) return { kind: "unable", why: USAGE };
  const found = await commitsOnBranch(asks, filePathSchema.parse(argv[0] ?? "."));
  return found.kind === "unreadable"
    ? { kind: "unable", why: shownWords(`commit-messages: couldn't look: ${found.why}`) }
    : { kind: "judged", report: messagesJudged(found.commits) };
};
