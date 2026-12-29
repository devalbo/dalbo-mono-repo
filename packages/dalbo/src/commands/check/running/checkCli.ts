import { exitCodeSchema } from "dalbo-facts";
import { wordOf } from "#src/catalog/ids.ts";
import { nameOf } from "#src/catalog/parsers.ts";
import { toolArgSchema } from "#src/adapters/ports.ts";
import { type Exit, PASSED, settle } from "#src/cli/args.ts";
import { recorded } from "#src/recording/recorded.ts";
import { answerSaid, cameSaid } from "./cameSaid.ts";
import type { RunCame } from "./checksRun.ts";
import { checkWords } from "./checkWords.ts";
import { checksRunFor } from "./theChecks.ts";

/** `dalbo check` on the command line (slice-003a4): its exit is the checks' own, whatever dalbo has to say of them. */

/** Ended by a signal, the program has no exit of its own: a failure all the same. */
const exitOf = ({ exited }: RunCame): Exit => exitCodeSchema.parse(exited ?? 1);

export const CHECK = recorded(nameOf("check"), checkWords, async (ctx, asked, cwd) => {
  const { before, reviewing, stopAtFirstFailure, cached } = asked;
  const through = [
    ...(stopAtFirstFailure ? [wordOf("stop-at-first-failure")] : []),
    ...(cached ? [wordOf("cached")] : []),
  ].map((word) => toolArgSchema.parse(word));
  const typed = { before, reviewing, through, author: asked.author ?? null };
  const ran = await checksRunFor(ctx, cwd, typed);
  return settle(ctx, ran, (came) => {
    const answer = answerSaid(came);
    if (answer !== null) ctx.print(answer);
    for (const words of cameSaid(came)) ctx.printError(words);
    const exit = exitOf(came);
    if (exit !== PASSED) ctx.recording?.found();
    return exit;
  });
});
