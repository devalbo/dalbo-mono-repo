import { commandLine, lineBreak, type Message, message, text } from "@optique/core/message";
import { commandWords } from "../catalog/said.ts";
import { type CommandError } from "../commands/result.ts";
import { timeSaid } from "../pages/templates/sliks.ts";
import { CONFIG_FILE, type ConfigFileFound, type ConfigShown } from "./config.contract.ts";
import type { ConfigJudged } from "./configPorts.ts";

/** What's said of a config that isn't right, wherever it's said (slice-043). */

/** As it's typed. */
const CONFIG_COMMAND = commandLine(`dalbo ${commandWords("config")}`);

type Problem = ConfigShown["problems"][number];

/** One thing wrong, as the rest of a line. */
export const problemSaid = (problem: Problem) => {
  switch (problem.is) {
    case "gone":
      return "it's gone, and there was one";
    case "not-read":
      return `it can't be read: ${problem.why}`;
    case "not-json":
      return problem.why;
    case "not-known":
      return `${problem.found} isn't a section or a setting here`;
    case "wrong":
      return `${problem.setting} is ${problem.shown}: ${problem.why}`;
    case "not-together":
      return `${problem.section}'s settings don't go together: ${problem.why}`;
  }
};

/** What's wrong, in one line: the first thing, and how many more. */
const faultSaid = ([first, ...more]: readonly Problem[]) => {
  if (first === undefined || first.is === "gone") return `${CONFIG_FILE} is gone`;
  if (first.is === "not-read") return `${CONFIG_FILE} can't be read: ${first.why}`;
  const others = more.length === 0 ? "" : `, and ${String(more.length)} more`;
  return `${CONFIG_FILE} is wrong, ${problemSaid(first)}${others}`;
};

/** The backup's age, as a message's time is said: `Dec 23 18:20 UTC`. */
export const agedSaid = (backup: ConfigFileFound) =>
  backup.is === "text" ? `, of ${timeSaid(backup.writtenAt, false)} UTC` : "";

/** The line each command says when it's going by the backup. */
export const usingBackup = ({ shown, backup }: ConfigJudged): Message =>
  message`dalbo: ${text(faultSaid(shown.problems))}. Using the last right one${text(agedSaid(backup))}. See: ${CONFIG_COMMAND}`;

/** What's wrong with the file, for `poll` to say at its top, which is read whole; null when nothing is. */
export const faultLine = (judged: ConfigJudged): Message | null => {
  if (judged.shown.problems.length === 0) return null;
  return judged.inForce === "backup"
    ? usingBackup(judged)
    : message`dalbo: ${text(faultSaid(judged.shown.problems))}, and there's no right copy of it to go by. See: ${CONFIG_COMMAND}`;
};

/** Whether all that's wrong is names this dalbo doesn't know: the file may be newer than it is. */
export const maybeOlder = (problems: readonly Problem[]) =>
  problems.length > 0 && problems.every(({ is }) => is === "not-known");

const OLDER_ADVICE =
  "this dalbo may be older than the file: use main's, or put the name right and run this again";
const MEND_ADVICE = "nothing was written: put it right, or make it {} for everything as shipped";

/** Refused, with nothing in force: the file wrong or gone, and no backup to go by. */
export const configInvalidError = ({ shown, file }: ConfigJudged): CommandError => ({
  code: "CONFIG_INVALID",
  message: message`${text(faultSaid(shown.problems))}, and there's no right copy of it to go by${lineBreak()}${text(maybeOlder(shown.problems) ? OLDER_ADVICE : MEND_ADVICE)}${lineBreak()}${text(file ?? CONFIG_FILE)}, each fault: ${CONFIG_COMMAND}`,
});
