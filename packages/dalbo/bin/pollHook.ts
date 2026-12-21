#!/usr/bin/env node
// The poll hook (slice-012d, Design 7): a `UserPromptSubmit` hook, its settings entry in
// `skills/dalbo-work/poll-hook.settings.json`. Reads Claude Code's input on stdin and prints a
// block's JSON, or nothing; its decision is `src/poll/hook.ts`'s. It runs the dalbo beside it, by
// `node`, never `pnpm` (its "Command failed" at a non-zero exit). Anything it can't read, or a poll
// that doesn't end in time, lets the prompt through. Always exits 0.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { nodeContext } from "../src/adapters/node.ts";
import { hookDecision, hookInputSchema, type PollRan } from "../src/poll/hook.ts";

/** Under the settings entry's 10 s, so a slow poll lets the prompt through itself. */
const POLL_TIMEOUT_MS = 8000;

const dalbo = new URL("dalbo.ts", import.meta.url).pathname;

const poll = (words: readonly string[]): Promise<PollRan> => {
  const ran = spawnSync(process.execPath, [dalbo, ...words], {
    encoding: "utf8",
    timeout: POLL_TIMEOUT_MS,
  });
  return Promise.resolve({ code: ran.status, stdout: shownWords(ran.stdout) });
};

const inputOf = (): unknown => {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return null;
  }
};

const input = hookInputSchema.safeParse(inputOf());
const decision = input.success
  ? await hookDecision(input.data, nodeContext(process.env).env, poll)
  : null;
if (decision !== null) process.stdout.write(JSON.stringify(decision));
