import { merge, object } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { flagOf, nameOf } from "../../catalog/parsers.ts";
import { PASSED, refuse } from "../../cli/args.ts";
import { author, relay, writeOf } from "../../cli/sliceCli.ts";
import { succeeded } from "../../commands/result.ts";
import { withStore } from "../../commands/storeAccess.ts";
import { timeSaid } from "../../pages/templates/sliks.ts";
import { recorded } from "../../recording/recorded.ts";
import { WHY } from "../../recording/why.ts";
import type { Unread } from "../queries/views.contract.ts";
import { unread } from "../queries/views.ts";
import { slikRowsIn } from "../rx.ts";
import { boxesRefusal, heldIn } from "./boxes.ts";
import { sliceRowsIn } from "./changedCli.ts";

/**
 * `dalbo inbox --unread` (slice-012e, Design 1): every agent with a message unseen, a line each, by
 * agent name, its count and its oldest. No agent, so the user's own shell can run it; a bare
 * `inbox` is the parser's usage error, naming `--unread`. A read: it writes nothing.
 */

/** What `inbox --unread` shows: a line an agent, or `nothing unseen`. */
export const unreadShown = (lines: Unread): string =>
  lines.length === 0
    ? "nothing unseen"
    : lines
        .map(
          ({ agent, count, oldest }) =>
            `  ${agent}: ${String(count)} unseen, the oldest ${oldest.writer}/${String(oldest.number)} @ ${timeSaid(oldest.at)} UTC`,
        )
        .join("\n");

export const inboxWords = merge(object({ unread: flagOf("unread"), author, relay }), WHY);

/** `dalbo inbox --unread`: each agent's unseen, counted. */
export const INBOX = recorded(nameOf("inbox"), inboxWords, async (ctx, asked, cwd) => {
  const read = await withStore(ctx, cwd, writeOf(asked), async (store, { root, repoId }) => {
    const rows = await slikRowsIn(store);
    const box = await boxesRefusal(ctx, root, heldIn(rows));
    return box ?? succeeded(unread(rows, await sliceRowsIn(store, repoId)));
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(shownWords(unreadShown(read.data)));
  return PASSED;
});
