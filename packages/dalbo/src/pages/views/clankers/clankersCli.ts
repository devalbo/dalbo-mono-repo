import { merge, object } from "@optique/core";
import { type Agent, type FilePath, timestampSchema } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { nameOf } from "#src/catalog/parsers.ts";
import { PASSED, settle } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { succeeded } from "#src/commands/result.ts";
import { sliceFactsOf } from "#src/commands/sliceView.ts";
import { type ReadArgs, withStore } from "#src/commands/storeAccess.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { runsIn } from "#src/sliks/reads/looks.ts";
import { importedRowsIn } from "#src/sliks/rx.ts";
import { type ClankerFacts, clankerRowOf, clankersInOrder, clankersSince } from "./clankersMade.ts";
import { clankersPrinted } from "./clankersPrinted.ts";

/** `dalbo view clankers` (slice-046c): every clanker and whom to poll, which `dalbo status` gives too. A read. */

/** How far back a clanker's last command, or a message to it, still has it shown (Design 4): 7 days. */
const SHOWN_FOR = 7 * 86_400_000;

/** The clankers printed, whoever most needs a poll first; or `agent`'s line alone, whoever it is. */
export const showClankers = async (
  ctx: Context,
  cwd: FilePath,
  args: ReadArgs,
  agent: Agent | null,
) => {
  const read = await withStore(ctx, cwd, args, async (store, { root, repoId }) => {
    const sliks = await importedRowsIn(ctx, root, store);
    if (!sliks.success) return sliks;
    const facts: ClankerFacts = {
      runs: await runsIn(ctx, store, repoId),
      sliks: sliks.data,
      highlights: await store.list("slikHighlighted"),
      slices: await sliceFactsOf(store.list, repoId),
    };
    const from = timestampSchema.parse(new Date(ctx.now() - SHOWN_FOR).toISOString());
    return succeeded(
      agent === null ? clankersInOrder(clankersSince(facts, from)) : [clankerRowOf(facts, agent)],
    );
  });
  return settle(ctx, read, (rows) => {
    ctx.print(clankersPrinted(rows, timestampSchema.parse(new Date(ctx.now()).toISOString())));
    return PASSED;
  });
};

export const VIEW_CLANKERS = recorded(
  nameOf("view clankers"),
  merge(object({ author, relay }), WHY),
  (ctx, asked, cwd) => showClankers(ctx, cwd, writeOf(asked), null),
);
