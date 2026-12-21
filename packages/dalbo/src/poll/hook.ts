import { defaultBranded, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { EnvValue } from "../adapters/ports.ts";
import { wordOf } from "../catalog/ids.ts";
import { commandWords } from "../catalog/said.ts";

/**
 * The poll hook's decision (slice-012d, Design 7, R13b): a `UserPromptSubmit` hook that, for a
 * prompt that is the session's own `/dalbo poll`, runs `poll` as typed, by name or `--self`, with
 * `--exit-code --check` (slice-012e, answer 14) and, at 0, blocks the prompt with that run's lines, so a poll with nothing to do costs no model turn. At 1 or
 * 2, or with `DALBO_CLANKER` or `DALBO_AUTHOR` unset (answer 30), the prompt goes through, and the
 * hook prints nothing, since what it prints at 0 reaches the model. The bin runs `poll` for it.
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

/** The hook's decision for `input`: a block with `poll`'s lines, or null to let the prompt by. */
export const hookDecision = async (
  input: HookInput,
  session: { readonly clanker: EnvValue | null; readonly author: EnvValue | null },
  poll: (words: readonly string[]) => Promise<PollRan>,
): Promise<HookBlock | null> => {
  if (session.clanker === null || session.author === null) return null;
  const typed = pollTyped(input.prompt, session.clanker);
  if (typed === null) return null;
  const { code, stdout } = await poll(hookPoll(typed.who));
  if (code !== 0) return null;
  const lines = [stdout.trimEnd(), ...(typed.command === RETIRED ? [OLD_NAME] : [])];
  return {
    decision: "block",
    reason: shownWords(lines.join("\n")),
    hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
  };
};
