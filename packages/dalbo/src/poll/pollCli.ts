import { type ShownWords, shownWords } from "dalbo-brands";
import { nameOf } from "#src/catalog/parsers.ts";
import { PASSED, refuse, settle } from "#src/cli/args.ts";
import { writeOf } from "#src/cli/sliceCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { agentAsked } from "#src/sliks/agentAsked.ts";
import type { Agent } from "dalbo-facts";
import { changedShown } from "#src/sliks/reads/changedCli.ts";
import { owedShown } from "#src/sliks/reads/owedCli.ts";
import { receiptsShown } from "#src/sliks/reads/receiptsCli.ts";
import { shownOf } from "#src/sliks/rxCli.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { idle, type Polled, pollFor } from "./poll.ts";
import { pollWords } from "./pollWords.ts";

/**
 * `dalbo poll <agent>|--self` on the command line (slice-012d, Design 7; the contract's answer
 * 17): each part under its heading, a blank line between blocks; with nothing to do, one line.
 */

/** The one line with nothing to do (answer 1). */
export const idleLine = (agent: Agent, lastSeen: Polled["lastSeen"]): ShownWords =>
  shownWords(
    lastSeen === null
      ? `nothing new for ${agent}, none seen yet`
      : `nothing new for ${agent} since ${lastSeen}`,
  );

/** The four parts, each its heading then its lines, as its own command prints them. */
export const partsOf = (polled: Polled): ShownWords =>
  shownWords(
    [
      `## new\n${shownOf(polled.fresh)}`,
      `## owed\n${owedShown(polled.owed)}`,
      `## receipts\n${receiptsShown(polled.receipts)}`,
      `## your slices\n${changedShown(polled.changed)}`,
    ].join("\n\n"),
  );

/**
 * `dalbo poll <agent>|--self`: `--self` said first; then the parts, or the one line. Refused, `CONFIG_INVALID`, where
 * `config.json` is wrong, before anything is shown or marked, new messages or none, `--check` too (slice-043).
 */
export const POLL = recorded(nameOf("poll"), pollWords, async (ctx, asked, cwd) => {
  const who = agentAsked(ctx, "poll", asked.who);
  if (!who.success) return refuse(ctx, who.error);
  const { agent, said } = who.data;
  if (said !== null) ctx.print(shownWords(said));
  // asked for its refusal: a new message's mark writes a page, or not, by this flag, and one rule is easier to know
  await ctx.workspaceConfig.read(FEATURE_FLAGS);
  const show = (polled: Polled): void => {
    if (idle(polled)) ctx.print(idleLine(agent, polled.lastSeen));
    else ctx.print(shownWords(said === null ? partsOf(polled) : `\n${partsOf(polled)}`));
  };
  const asking = { agent, check: asked.check === true };
  const result = await pollFor(ctx, cwd, writeOf(asked), asking, show);
  return settle(ctx, result, ({ extra }) => {
    if (asked.exitCode !== true || idle(extra)) return PASSED;
    ctx.recording?.found();
    return 1;
  });
});
