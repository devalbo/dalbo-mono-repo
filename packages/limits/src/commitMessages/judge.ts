import { countsOf, shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import type { Said } from "dalbo-version-control";
import { failing, passing } from "#src/report.ts";
import type { MessagesJudged } from "./commitMessages.contract.ts";

/** commit-messages' judging (slice-023g): a message is its subject, and nothing after it but blank lines. */

const LINE_END = /\r\n|\r|\n/u;

/** What's wrong with one: nothing, or its commit and subject, then each line that follows. */
const faultOf = ({ commit, message }: Said): readonly ShownWords[] => {
  const [subject, ...rest] = message.split(LINE_END).filter((line) => line.trim() !== "");
  const short = commit.slice(0, 8);
  if (subject === undefined) return [shownWords(`✗ ${short} has an empty message`)];
  if (rest.length === 0) return [];
  return [
    shownWords(`✗ ${short} "${subject}" has more than its subject:`),
    ...rest.map((line) => shownWords(`    ${line}`)),
  ];
};

export const messagesJudged: MessagesJudged = (commits) => {
  const faults = commits.map((each) => faultOf(each)).filter((lines) => lines.length > 0);
  if (faults.length > 0) {
    return failing(
      [
        ...faults.flat(),
        shownWords(
          `commit-messages ✗: ${String(faults.length)} refused of ${String(commits.length)} read: a message is one line, with no body and no trailer`,
        ),
      ],
      // A message is the branch's, and in no file.
      countsOf(
        faults.map((lines) => ({
          of: lines.length > 1 ? "more-than-a-subject" : "no-subject",
          in: ".",
        })),
        false,
      ),
    );
  }
  return passing(
    shownWords(
      commits.length === 0
        ? "commit-messages ✓: none to read: HEAD has no commit that main hasn't, or on main, origin/main"
        : `commit-messages ✓: ${String(commits.length)} read, each one line`,
    ),
    [],
  );
};
