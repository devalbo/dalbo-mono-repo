import { lineBreak, text } from "@optique/core/message";
import { suggested } from "#src/catalog/said.ts";
import { type CommandError } from "#src/commands/result.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { CONFIG_FILE, type ConfigShown } from "./config.contract.ts";
import type { ConfigJudged } from "./configPorts.ts";

/** What's said of a config that isn't right, wherever it's said (slice-043). */

type Problem = ConfigShown["problems"][number];

/** One thing wrong, as the rest of a line. */
export const problemSaid = (problem: Problem) => {
  if (problem.is === "gone") return "it's gone, and there was one";
  if (problem.is === "not-read") return `it can't be read: ${problem.why}`;
  if (problem.is === "not-json") return problem.why;
  if (problem.is === "not-known") return `${problem.found} isn't a section or a setting here`;
  return problem.is === "wrong"
    ? `${problem.setting} is ${problem.shown}: ${problem.why}`
    : `${problem.section}'s settings don't go together: ${problem.why}`;
};

/** The first thing wrong, with the file's name. */
const faultSaid = (first: Problem | undefined) => {
  if (first === undefined || first.is === "gone")
    return `${CONFIG_FILE} is gone, and there was one`;
  if (first.is === "not-read") return `${CONFIG_FILE} can't be read: ${first.why}`;
  return `${CONFIG_FILE} is wrong, ${problemSaid(first)}`;
};

/** Where the last right one is, to put back by hand, or that there's none. */
export const copySaid = ({ copy }: Pick<ConfigJudged, "copy">) =>
  copy === null
    ? "there's no copy of a right one; {} has everything as shipped"
    : `the last right one, of ${timeSaid(copy.writtenAt, false)} UTC, is at ${copy.at}`;

/** Whether all that's wrong is names this dalbo doesn't know: the file may be newer than it is. */
export const maybeOlder = (problems: readonly Problem[]) =>
  problems.length > 0 && problems.every(({ is }) => is === "not-known");

const MEND = `then: ${suggested("config", [], "")}`;

/** How it's put right, by what's wrong with it. */
const mendSaid = (problems: readonly Problem[]) => {
  if (maybeOlder(problems)) {
    return `this dalbo may be older than the file: use main's, or put the name right, ${MEND}`;
  }
  return problems.some(({ is }) => is === "gone") ? `put it back, ${MEND}` : `mend it, ${MEND}`;
};

/** Refused: the file is wrong, or gone where there's a copy. Each fault, how to put it right, and where the last right one is. */
export const configInvalidError = (judged: ConfigJudged): CommandError => {
  const [first, ...more] = judged.shown.problems;
  const lines = [
    faultSaid(first),
    ...more.map((problem) => `and ${problemSaid(problem)}`),
    mendSaid(judged.shown.problems),
    copySaid(judged),
  ];
  return {
    code: "CONFIG_INVALID",
    message: lines.flatMap((line, at) => [...(at === 0 ? [] : [lineBreak()]), text(line)]),
  };
};
