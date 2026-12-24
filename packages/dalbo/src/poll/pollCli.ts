import { type ShownWords, shownWords } from "dalbo-brands";
import { nameOf } from "../catalog/parsers.ts";
import { PASSED, refuse, settle } from "../cli/args.ts";
import { writeOf } from "../cli/sliceCli.ts";
import { recorded } from "../recording/recorded.ts";
import { agentAsked } from "../sliks/agentAsked.ts";
import type { Agent } from "dalbo-facts";
import { changedShown } from "../sliks/reads/changedCli.ts";
import { owedShown } from "../sliks/reads/owedCli.ts";
import { receiptsShown } from "../sliks/reads/receiptsCli.ts";
import { shownOf } from "../sliks/rxCli.ts";
import { faultLine } from "../workspace/configWords.ts";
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

/** Said where a new message is shown and can't be marked: marking one writes a page, or not, by a setting. */
const NOT_MARKED = shownWords(
  "no message is marked seen till config.json is right, so these are shown again at the next poll",
);

/** `dalbo poll <agent>|--self`: `--self` said first, then what's wrong with `config.json`, if anything is (slice-043); then the parts, or the one line. */
export const POLL = recorded(nameOf("poll"), pollWords, async (ctx, asked, cwd) => {
  const who = agentAsked(ctx, "poll", asked.who);
  if (!who.success) return refuse(ctx, who.error);
  const { agent, said } = who.data;
  if (said !== null) ctx.print(shownWords(said));
  const judged = await ctx.workspaceConfig.judged();
  const fault = faultLine(judged);
  if (fault !== null) ctx.print(ctx.say(fault));
  const checkAsked = asked.check === true;
  // Nothing to go by: the messages are shown all the same, since one may say how to mend it.
  const unmarked = !checkAsked && judged.inForce === "nothing";
  const show = (polled: Polled): void => {
    if (unmarked && polled.fresh.length > 0) ctx.print(NOT_MARKED);
    if (idle(polled)) ctx.print(idleLine(agent, polled.lastSeen));
    else ctx.print(shownWords(said === null ? partsOf(polled) : `\n${partsOf(polled)}`));
  };
  const asking = { agent, check: checkAsked || unmarked };
  const result = await pollFor(ctx, cwd, writeOf(asked), asking, show);
  return settle(ctx, result, ({ extra }) => {
    if (asked.exitCode !== true || idle(extra)) return PASSED;
    ctx.recording?.found();
    return 1;
  });
});
