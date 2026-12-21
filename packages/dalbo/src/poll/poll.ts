import type { Context, FilePath } from "../adapters/ports.ts";
import { CHANGED_LOOKS } from "../cli/sliceCli.ts";
import { type CommandResult, succeeded } from "../commands/result.ts";
import { type MaybeSigned, signAndMaybeWrite } from "../commands/signing.ts";
import type { WriteArgs } from "../commands/storeAccess.ts";
import { factOfSchema, FACTS } from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import type { SlikRows } from "../pages/sliks.ts";
import { notYou } from "../sliks/agentAsked.ts";
import { type Changed, changed } from "../sliks/queries/changed.ts";
import {
  newSliks,
  type NewSliks,
  owed,
  type Owed,
  receipts,
  type Receipts,
} from "../sliks/queries/sliks.ts";
import { sinceOf } from "../sliks/queries/since.ts";
import { sliceRowsIn } from "../sliks/reads/changedCli.ts";
import { runsIn } from "../sliks/reads/looks.ts";
import { RECEIPTS_LOOKS } from "../sliks/reads/receiptsCli.ts";
import { boxesRefusal, heldIn } from "../sliks/reads/boxes.ts";
import { slikRowsIn } from "../sliks/rx.ts";

/**
 * `dalbo poll` (slice-012d, Design 7): the four queries through their interfaces alone, read under
 * one held write, shown, then the new messages marked seen, by id, once all four are shown; a
 * `--check` marks nothing.
 */

const FACT = factOfSchema(FACTS);

/** What a poll found: each part, and the last message the agent saw, for the one line. */
export interface Polled {
  readonly fresh: NewSliks;
  readonly owed: Owed;
  readonly receipts: Receipts;
  readonly changed: Changed;
  readonly lastSeen: string | null;
}

/** Whether there's nothing to do: no part with anything in it (R13). */
export const idle = ({ fresh, owed: owes, receipts: news, changed: changes }: Polled): boolean =>
  fresh.length === 0 && owes.length === 0 && news.length === 0 && changes.length === 0;

/** The last message `agent` saw, as `<writer>/<N>`; null when it never saw one (answer 1). */
const lastSeenOf = (rows: SlikRows, agent: Agent): string | null => {
  const last = rows.seen.filter((one) => one.by === agent).at(-1);
  const slik = rows.sliks.find((one) => one.id === last?.slik);
  return slik === undefined ? null : `${slik.writer}/${String(slik.number)}`;
};

/** Polls for `agent`: `show` given the four parts, then the seen marks unless `check`. */
export const pollFor = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: { readonly agent: Agent; readonly check: boolean },
  show: (polled: Polled) => void,
): Promise<CommandResult<MaybeSigned<Polled>>> =>
  signAndMaybeWrite(ctx, from, args, async ({ me, at, store, repoId, root }) => {
    const { agent, check } = asked;
    if (agent !== me) return notYou("poll", agent, me);
    const rows = await slikRowsIn(store);
    const box = await boxesRefusal(ctx, root, heldIn(rows));
    if (box !== null) return box;
    const runs = await runsIn(ctx, store, repoId);
    const polled: Polled = {
      fresh: newSliks(rows, agent),
      owed: owed(rows, agent),
      receipts: receipts(rows, agent, sinceOf(runs, agent, RECEIPTS_LOOKS)),
      changed: changed(
        await sliceRowsIn(store, repoId),
        agent,
        sinceOf(runs, agent, CHANGED_LOOKS),
      ),
      lastSeen: lastSeenOf(rows, agent),
    };
    show(polled);
    const [first, ...rest] = check
      ? []
      : polled.fresh.map(({ id }) =>
          FACT.parse({ type: "slikSeen", atTime: at, slikId: id, seenByAgent: agent }),
        );
    return succeeded(
      first === undefined
        ? { facts: null, extra: polled }
        : { facts: [first, ...rest], extra: polled },
    );
  });
