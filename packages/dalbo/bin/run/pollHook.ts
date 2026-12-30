// The poll hook (slice-012d, Design 7): a `UserPromptSubmit` hook, its settings entry in
// `skills/dalbo-work/poll-hook.settings.json`. Reads Claude Code's input on stdin and prints its
// decision's JSON, a block or its line alone (slice-012f, answer 80), or nothing; the decision is
// `src/poll/hook.ts`'s. It runs the dalbo beside it, by `node`, never `pnpm` (its "Command failed"
// at a non-zero exit). Anything it can't read lets the prompt through in silence; a poll that
// doesn't end in time lets it through, saying so. Always exits 0.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { nodeContext } from "#src/adapters/node.ts";
import { programSync, tellsItsTimes } from "#src/adapters/timings/ownTimes.ts";
import { BUILT } from "#src/workspace/shipped/running.ts";
import { hookDecision, hookInputSchema, type hookPoll, type PollRan } from "#src/poll/hook.ts";

tellsItsTimes(process.env);

/** Under the settings entry's 10 s, so a slow poll lets the prompt through itself. */
const POLL_TIMEOUT_MS = 8000;

/** Beside it once built, and a folder up in the source (slice-045b, Design 11). */
const dalbo = join(import.meta.dirname, BUILT ? "dalbo.mjs" : "../dalbo.ts");

const poll = (words: ReturnType<typeof hookPoll>): Promise<PollRan> => {
  const ran = programSync(() =>
    spawnSync(process.execPath, [dalbo, ...words], {
      encoding: "utf8",
      timeout: POLL_TIMEOUT_MS,
    }),
  );
  return Promise.resolve({ code: ran.status, stdout: shownWords(ran.stdout) });
};

/** Claude Code's input; null for what isn't it. */
const inputOf = () => {
  try {
    return hookInputSchema.safeParse(JSON.parse(readFileSync(0, "utf8"))).data ?? null;
  } catch {
    return null;
  }
};

const input = inputOf();
if (input !== null) {
  const decision = await hookDecision(input, nodeContext(process.env).env, poll);
  if (decision !== null) process.stdout.write(JSON.stringify(decision));
}
