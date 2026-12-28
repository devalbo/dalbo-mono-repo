import {
  commandLine,
  lineBreak,
  type Message,
  message,
  optionName,
  value,
} from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type FileText, whyOf } from "dalbo-facts";
import type { ToolOutput } from "#src/adapters/ports.ts";
import { wordOf } from "#src/catalog/ids.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import {
  type CheckRefusal,
  type ChecksBy,
  type ChecksOffered,
  checksOfferedSchema,
  packageChecksSchema,
} from "#src/commands/check/dalboCheck.contract.ts";

/** What `dalbo check` is asked for, and the repo's own program for it, looked at before anything's started (slice-003a4, Designs 1, 6 and 8). */

/** Every refusal names the way to the checks with no dalbo in it, for when dalbo is what's broken (Design 7). */
const refused = (code: CheckRefusal, why: Message): CommandResult<never> =>
  failed(
    code,
    message`${why}${lineBreak()}to run the checks without dalbo: ${commandLine("pnpm check:direct")}`,
  );

export const notStarted = (why: ShownWords): CommandResult<never> =>
  refused("CHECKS_NOT_STARTED", message`the repo's checks can't be started: ${why}`);

const NONE_SET = refused(
  "NO_CHECKS_SET",
  message`this repo hasn't said how its checks are run${lineBreak()}name the program in the root's package.json: ${commandLine('"dalbo": { "checksBy": ["node", "<its file>"] }')}`,
);

/** The program that runs the repo's checks, by its root's `package.json`; null where there's no such file. */
export const checksBySet = (manifest: FileText | null): CommandResult<ChecksBy> => {
  if (manifest === null) return NONE_SET;
  try {
    const { dalbo } = packageChecksSchema.parse(JSON.parse(manifest));
    return dalbo === undefined ? NONE_SET : succeeded(dalbo.checksBy);
  } catch (error) {
    return notStarted(shownWords(`package.json's "dalbo" isn't as it should be: ${whyOf(error)}`));
  }
};

/** What the program answered to `--offers`. */
export const offersIn = (answer: ToolOutput): CommandResult<ChecksOffered> => {
  try {
    return succeeded(checksOfferedSchema.parse(JSON.parse(answer)));
  } catch (error) {
    return notStarted(
      shownWords(`its answer to --offers isn't one dalbo can read: ${whyOf(error)}`),
    );
  }
};

type Before = ChecksOffered["before"][number];
type Reviewing = ChecksOffered["reviewing"][number];

/** What was typed: a step, or none; and what's under review, or nothing. */
export interface CheckTyped {
  readonly before: Before | null;
  readonly reviewing: readonly Reviewing[];
}
/** The same, once the program is known to have each. */
export interface CheckAsked extends CheckTyped {
  readonly before: Before;
}

/** Refused for a word the program hasn't, with those it has. */
export const askedOf = (
  { before, unlessTyped, reviewing }: ChecksOffered,
  typed: CheckTyped,
): CommandResult<CheckAsked> => {
  const step = typed.before ?? unlessTyped;
  if (!before.includes(step))
    return refused(
      "NOT_OFFERED",
      message`${optionName(wordOf("before"))} ${value(step)} is no step of this repo's checks${lineBreak()}its steps: ${value(before.join(", "))}`,
    );
  const unknown = typed.reviewing.filter((each) => !reviewing.includes(each));
  if (unknown.length > 0)
    return refused(
      "NOT_OFFERED",
      message`${optionName(wordOf("reviewing"))} ${value(unknown.join(", "))} is nothing this repo's checks can be narrowed to${lineBreak()}they can be to: ${value(reviewing.join(", "))}`,
    );
  return succeeded({ before: step, reviewing: typed.reviewing });
};
