import { merge, object } from "@optique/core";
import { type ShownWords, shownWords } from "dalbo-brands";
import { wordOf } from "#src/catalog/ids.ts";
import { nameOf } from "#src/catalog/parsers.ts";
import { commandWords } from "#src/catalog/said.ts";
import { PASSED, refuse, settle } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { messageLines } from "#src/pages/templates/sliks.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { agentAsked, whoWords } from "./agentAsked.ts";
import type { NewSliks } from "#src/sliks/queries/sliks.ts";
import { takeSliks } from "./rx.ts";

/**
 * `dalbo sliks rx <agent>|--self` on the command line (slice-012d, Design 2): what it prints, as
 * the contract has it, before the messages are marked seen.
 */

/** The last line, under the messages (the contract's answer 11: a blank line before it). */
export const CLOSING = "respond to each request, do what they ask, send on what follows";

/** The line under a request still owed: the three responses `label` gives it. */
const respondLine = ({ writer, number }: NewSliks[number]["page"]): ShownWords => {
  const reason = `${wordOf("reason")} "<why>"`;
  const label = `dalbo ${commandWords("label")} ${writer.agent}/${String(number)}`;
  return shownWords(`  respond: ${label} accepted | declined ${reason} | questioned [${reason}]`);
};

/** What `rx` shows: `pong`, each message's lines and its `respond:` line, a blank between, the closing line. */
export const shownOf = (taken: NewSliks): ShownWords => {
  if (taken.length === 0) return shownWords("pong: nothing new");
  const each = taken.map(({ page, respond }) =>
    [...messageLines(page), ...(respond ? [respondLine(page)] : [])].join("\n"),
  );
  return shownWords(
    [`pong: ${String(taken.length)} new`, each.join("\n\n"), "", CLOSING].join("\n"),
  );
};

const rxWords = object({ who: whoWords("sliks rx"), author, relay });

/**
 * `dalbo sliks rx <agent>|--self`: `--self` said back first, then the messages, then marked seen. Refused before any is
 * shown where `config.json` is wrong, as `poll` is (slice-043).
 */
export const RX = recorded(nameOf("sliks rx"), merge(rxWords, WHY), async (ctx, asked, cwd) => {
  const who = agentAsked(ctx, "sliks rx", asked.who);
  if (!who.success) return refuse(ctx, who.error);
  const { agent, said } = who.data;
  if (said !== null) ctx.print(shownWords(said));
  await ctx.workspaceConfig.read(FEATURE_FLAGS);
  const show = (taken: NewSliks): void => {
    ctx.print(shownWords(said === null ? shownOf(taken) : `\n${shownOf(taken)}`));
  };
  const result = await takeSliks(ctx, cwd, writeOf(asked), agent, show);
  return settle(ctx, result, () => PASSED);
});
