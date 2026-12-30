import { merge, object } from "@optique/core";
import { type ShownWords, shownWords } from "dalbo-brands";
import { flagOf, nameOf } from "#src/catalog/parsers.ts";
import { PASSED, refuse } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import type { Unread } from "#src/sliks/queries/views.contract.ts";
import { unread } from "#src/sliks/queries/views.ts";
import { importedOf, SLIK_KINDS } from "./imported.ts";
import { boxFiles } from "./boxes.ts";
import { SLICE_KINDS, sliceRowsOf } from "./changedCli.ts";

/**
 * `dalbo inbox --unread` (slice-012e, Design 1): every agent with a message unseen, a line each, by
 * agent name, its count and its oldest. No agent, so the user's own shell can run it; a bare
 * `inbox` is the parser's usage error, naming `--unread`. A read: it writes nothing.
 */

/** What `inbox --unread` shows: a line an agent, or `nothing unseen`. */
export const unreadShown = (lines: Unread): ShownWords =>
  shownWords(
    lines.length === 0
      ? "nothing unseen"
      : lines
          .map(
            ({ agent, count, oldest }) =>
              `  ${agent}: ${String(count)} unseen, the oldest ${oldest.writer}/${String(oldest.number)} @ ${timeSaid(oldest.at, true)} UTC`,
          )
          .join("\n"),
  );

export const inboxWords = merge(object({ unread: flagOf("unread"), author, relay }), WHY);

/** `dalbo inbox --unread`: each agent's unseen, counted. */
export const INBOX = recorded(nameOf("inbox"), inboxWords, async (ctx, asked, cwd) => {
  const read = await withStore(ctx, cwd, writeOf(asked), async (store, { root, repoId }) => {
    const { rows, first } = await store.readOnly({
      begins: "now",
      first: () => boxFiles(ctx, root),
      kinds: [...SLIK_KINDS, ...SLICE_KINDS],
    });
    const imported = importedOf(rows, first);
    if (!imported.success) return imported;
    return succeeded(unread(imported.data, sliceRowsOf(rows, repoId)));
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(unreadShown(read.data));
  return PASSED;
});
