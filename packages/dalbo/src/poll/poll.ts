import type { Context } from "#src/adapters/ports.ts";
import type { Agent, DalboFacts, FactType, FilePath } from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { CHANGED_LOOKS } from "#src/cli/sliceCli.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { type HasBefore, runSigned } from "#src/commands/signed/signedCommand.ts";
import type { MaybeSigned } from "#src/commands/signing.ts";
import { marksFor, shownNotMarked } from "#src/sliks/marks.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import type { SlikRows } from "#src/pages/sliks.ts";
import { notYou } from "#src/sliks/agentAsked.ts";
import { type Changed, changed } from "#src/sliks/queries/changed.ts";
import {
  newSliks,
  type NewSliks,
  owed,
  type Owed,
  receipts,
  type Receipts,
} from "#src/sliks/queries/sliks.ts";
import type { Ran } from "#src/sliks/queries/since.ts";
import { boxFiles } from "#src/sliks/reads/boxes.ts";
import { SLICE_KINDS, sliceRowsOf } from "#src/sliks/reads/changedCli.ts";
import { runsOf, runsWaiting, toldTo } from "#src/sliks/reads/looks.ts";
import { RECEIPTS_LOOKS } from "#src/sliks/reads/receiptsCli.ts";
import { importedOf, SLIK_KINDS } from "#src/sliks/reads/imported.ts";

/**
 * `dalbo poll` (slice-012d, Design 7; slice-033c, Designs 7 to 10): the four queries through their interfaces alone, read
 * together with no lock, once a write that was under way has ended, and shown; then the new messages marked seen, by id, the lock
 * had for that alone. A `--check`, and a poll with none new, never take it to write.
 */

const COMMAND_RAN: FactType<DalboFacts> & "commandRan" = "commandRan";

/** What a poll found: each part, and the last message the agent saw, for the one line. */
export interface Polled {
  readonly fresh: NewSliks;
  readonly owed: Owed;
  readonly receipts: Receipts;
  readonly changed: Changed;
  readonly lastSeen: ShownWords | null;
}

/** Whether there's nothing to do: no part with anything in it (R13). */
export const idle = ({ fresh, owed: owes, receipts: news, changed: changes }: Polled): boolean =>
  fresh.length === 0 && owes.length === 0 && news.length === 0 && changes.length === 0;

/** The last message `agent` saw, as `<writer>/<N>`; null when it never saw one (answer 1). */
const lastSeenOf = (rows: SlikRows, agent: Agent): ShownWords | null => {
  const last = rows.seen.filter((one) => one.by === agent).at(-1);
  const slik = last === undefined ? undefined : rows.byId(last.slik);
  return slik === undefined ? null : shownWords(`${slik.writer}/${String(slik.number)}`);
};

/** What's read before the rows: the boxes' files, and the runs waiting to be written. */
interface ReadFirst {
  readonly files: Awaited<ReturnType<typeof boxFiles>>;
  readonly waiting: readonly Ran[];
}

/** The kinds a poll reads. */
const POLL_KINDS = [...SLIK_KINDS, ...SLICE_KINDS, COMMAND_RAN];
type PollKind = (typeof POLL_KINDS)[number];

/** The four parts, from what was read; or the refusal, a box not imported. */
const polledOf = (
  ctx: Context,
  { who: { repoId }, rows, first }: HasBefore<PollKind, ReadFirst>,
  agent: Agent,
): CommandResult<Polled> => {
  const imported = importedOf(rows, first.files);
  if (!imported.success) return imported;
  const sliks = imported.data;
  const runs = runsOf(rows, first.waiting, repoId);
  const told = toldTo(ctx, runs);
  return succeeded({
    fresh: newSliks(sliks, agent),
    owed: owed(sliks, agent),
    receipts: receipts(sliks, agent, told(agent, RECEIPTS_LOOKS)),
    changed: changed(sliceRowsOf(rows, repoId), agent, told(agent, CHANGED_LOOKS)),
    lastSeen: lastSeenOf(sliks, agent),
  });
};

/** Polls for `agent`: `show` given the four parts, then the seen marks unless `check`. */
export const pollFor = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  { agent, check }: { readonly agent: Agent; readonly check: boolean },
  show: (polled: Polled) => void,
): Promise<CommandResult<MaybeSigned<Polled>>> =>
  runSigned(
    ctx,
    { from, args },
    {
      begins: "after-the-write-under-way",
      kinds: POLL_KINDS,
      first: async ({ root, repoId }): Promise<ReadFirst> => {
        const files = await boxFiles(ctx, root);
        const waiting = await runsWaiting(ctx, repoId);
        return { files, waiting };
      },
      before: (read) => {
        const { me } = read.who;
        if (agent !== me) return Promise.resolve(notYou("poll", agent, me));
        const polled = polledOf(ctx, read, agent);
        if (!polled.success) return Promise.resolve(polled);
        show(polled.data);
        return Promise.resolve(
          succeeded(
            check || polled.data.fresh.length === 0
              ? { is: "done", answer: { facts: null, extra: polled.data } }
              : { is: "hold", found: polled.data },
          ),
        );
      },
      decide: ({ rows, at, found }) =>
        Promise.resolve(
          succeeded({ facts: marksFor(agent, found.fresh, { rows, at }), extra: found }),
        ),
      heldOff: (locked, { fresh }) =>
        shownNotMarked(
          locked,
          fresh.map(({ id }) => id),
        ),
    },
  );
