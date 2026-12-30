import { merge, object } from "@optique/core";
import { type ShownWords, shownWords } from "dalbo-brands";
import { nameOf } from "#src/catalog/parsers.ts";
import { PASSED, refuse } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { agentAsked, selfNotYou, whoWords } from "#src/sliks/agentAsked.ts";
import { owed, type Owed } from "#src/sliks/queries/sliks.ts";
import { importedRowsIn } from "./imported.ts";

/**
 * `dalbo sliks owed <agent>|--self` (slice-012d, Design 3): each direct request the agent has seen
 * and still owes, a line each, oldest first, with its response (the contract's answer 15).
 */

/** A response as `owed` and `receipts` say it: `; accepted`, `; questioned: <reason>`. */
export const responseSaid = (response: Owed[number]["response"]): ShownWords =>
  shownWords(
    response === null
      ? ""
      : `; ${response.label}${response.because === null ? "" : `: ${response.because}`}`,
  );

/** What `owed` shows: a line a request, or `nothing owed`. */
export const owedShown = (lines: Owed): ShownWords =>
  shownWords(
    lines.length === 0
      ? "nothing owed"
      : lines
          .map(
            ({ writer, number, at, firstLine, response }) =>
              `  ${writer}/${String(number)} @ ${timeSaid(at, true)} UTC: ${firstLine}${responseSaid(response)}`,
          )
          .join("\n"),
  );

export const owedWords = merge(object({ who: whoWords("sliks owed"), author, relay }), WHY);

/** `dalbo sliks owed <agent>|--self`: `--self` said back first, then what's owed. */
export const OWED = recorded(nameOf("sliks owed"), owedWords, async (ctx, asked, cwd) => {
  const who = agentAsked(ctx, "sliks owed", asked.who);
  if (!who.success) return refuse(ctx, who.error);
  const { agent, said } = who.data;
  if (said !== null) ctx.print(shownWords(said));
  const read = await withStore(ctx, cwd, writeOf(asked), async (store, { me, root }) => {
    const mismatch = selfNotYou("sliks owed", who.data, me);
    if (mismatch !== null) return mismatch;
    const imported = await importedRowsIn(ctx, root, store);
    return imported.success ? succeeded(owed(imported.data, agent)) : imported;
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(shownWords(`${said === null ? "" : "\n"}${owedShown(read.data)}`));
  return PASSED;
});
