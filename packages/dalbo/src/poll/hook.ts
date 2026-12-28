import { defaultBranded, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { EnvValue } from "#src/adapters/ports.ts";
import { wordOf } from "#src/catalog/ids.ts";
import { commandWords } from "#src/catalog/said.ts";

/**
 * The poll hook's decision (slice-012d, Design 7, R13b): a `UserPromptSubmit` hook that, for a
 * prompt that is the session's own `/dalbo poll`, runs `poll` as typed, by name or `--self`, with
 * `--exit-code --check` (slice-012e, answer 14) and, at 0, blocks the prompt with that run's lines, so a poll with nothing to do costs no model turn. At any
 * other exit, or with `DALBO_AUTHOR` unset (answer 30), the prompt goes through. Each time it fires
 * it says so in one line (slice-012f, answer 80): heading a block's reason, or alone as
 * `systemMessage`, never plain text, which would reach the model. For any other prompt, or with
 * `DALBO_CLANKER` unset, it's silent. The bin runs `poll` for it.
 */

/** The prompt as the hook is given it: a slash command as typed, not its expansion. */
export const hookPromptSchema = defaultBranded("HookPrompt", z.string()).schema();

/** The hook's input, read from stdin: its prompt, the rest of what Claude Code sends left. */
export const hookInputSchema = z.looseObject({ prompt: hookPromptSchema });
export type HookInput = z.infer<typeof hookInputSchema>;

/** What a run of `poll` gave: its exit, null when it didn't end, and what it printed. */
export interface PollRan {
  readonly code: number | null;
  readonly stdout: ShownWords;
}

/** What the hook prints to block a prompt, the reason shown to the person, the prompt dropped. */
export interface HookBlock {
  readonly decision: "block";
  readonly reason: ShownWords;
  readonly hookSpecificOutput: {
    readonly hookEventName: "UserPromptSubmit";
    readonly suppressOriginalPrompt: true;
  };
}

/** What the hook prints when it fired and the prompt goes through: its line, shown to the person. */
export interface HookPassed {
  readonly systemMessage: ShownWords;
}

/** The hook's line at `poll`'s 0, the first of the block's reason. */
const ANSWERED = "poll hook fired: nothing to do, answered without the model";

/** The hook's line when the prompt goes through to `clanker`, and why. */
const passed = (why: string, clanker: string): HookPassed => ({
  systemMessage: shownWords(`poll hook fired: ${why}, passed to ${clanker}`),
});

/** Why the prompt goes through, by `poll`'s exit: null when it didn't end in time. */
const whyPassed = (code: number | null): string => {
  if (code === null) return "poll didn't end in time";
  return code === 1 ? "something to do" : "poll was refused";
};

/** `poll`'s old name, while it's retired, and what a poll typed by it ends with. */
const RETIRED = "ping";
const OLD_NAME = "ping is poll's old name, being retired";

/** What the hook runs for a poll typed for `who`: the same poll, writing nothing. */
export const hookPoll = (who: string): readonly string[] => [
  commandWords("poll"),
  who,
  wordOf("exit-code"),
  wordOf("check"),
];

/** How a prompt names the session's own poll: by which name, and for whom as typed. */
export interface PollTyped {
  readonly command: "poll" | "ping";
  readonly who: string;
}

/**
 * How the prompt names `poll`, when it's the session's own poll and nothing more: `/dalbo poll`
 * or `ping`, then `--self` or the clanker's name; null for any other prompt.
 */
export const pollTyped = (prompt: string, clanker: string): PollTyped | null => {
  const [slash, command, who, ...rest] = prompt.trim().split(/\s+/u);
  if (
    slash !== "/dalbo" ||
    rest.length > 0 ||
    who === undefined ||
    (who !== wordOf("self") && who !== clanker)
  ) {
    return null;
  }
  if (command === RETIRED) return { command: RETIRED, who };
  return command === commandWords("poll") ? { command: "poll", who } : null;
};

/** The hook's decision for `input`: a block with `poll`'s lines, its line alone, or null: silence. */
export const hookDecision = async (
  input: HookInput,
  session: { readonly clanker: EnvValue | null; readonly author: EnvValue | null },
  poll: (words: readonly string[]) => Promise<PollRan>,
): Promise<HookBlock | HookPassed | null> => {
  if (session.clanker === null) return null;
  const typed = pollTyped(input.prompt, session.clanker);
  if (typed === null) return null;
  if (session.author === null) return passed("DALBO_AUTHOR is unset", session.clanker);
  const { code, stdout } = await poll(hookPoll(typed.who));
  if (code !== 0) return passed(whyPassed(code), session.clanker);
  const lines = [ANSWERED, stdout.trimEnd(), ...(typed.command === RETIRED ? [OLD_NAME] : [])];
  return {
    decision: "block",
    reason: shownWords(lines.join("\n")),
    hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
  };
};
