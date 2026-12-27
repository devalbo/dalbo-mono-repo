import type { Agent, FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { runSigned } from "#src/commands/signed/signedCommand.ts";
import type { MaybeSigned } from "#src/commands/signing.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import { marksFor, shownNotMarked } from "#src/sliks/marks.ts";
import { notYou } from "#src/sliks/agentAsked.ts";
import { newSliks, type NewSliks } from "#src/sliks/queries/sliks.ts";
import { importedOf, sliksReading } from "#src/sliks/reads/imported.ts";

/**
 * `dalbo sliks rx` (slice-012d, Design 2): the agent's new messages shown, then marked seen, by
 * id, those shown and no other, in one write. Shown first: a run stopped while showing them marks
 * nothing (RX-03), and a message written after the read is left for the next run (RX-06).
 */

/**
 * Takes in `agent`'s new messages: `show` given them, then a `slikSeen` for each it was given; with
 * none, nothing written. Refused, `AGENT_NOT_YOU`, for an agent not the runner.
 */
export const takeSliks = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  agent: Agent,
  show: (taken: NewSliks) => void,
): Promise<CommandResult<MaybeSigned<NewSliks>>> =>
  runSigned(
    ctx,
    { from, args },
    {
      begins: "now",
      ...sliksReading(ctx),
      before: ({ who, rows, first }) => {
        if (agent !== who.me) return Promise.resolve(notYou("sliks rx", agent, who.me));
        const read = importedOf(rows, first);
        if (!read.success) return Promise.resolve(read);
        const taken = newSliks(read.data, agent);
        show(taken);
        return Promise.resolve(
          succeeded(
            taken.length === 0
              ? { next: "done", answer: { facts: null, extra: taken } }
              : { next: "hold", found: taken },
          ),
        );
      },
      decide: ({ rows, at, found }) =>
        Promise.resolve(succeeded({ facts: marksFor(agent, found, { rows, at }), extra: found })),
      heldOff: (locked, found) =>
        shownNotMarked(
          locked,
          found.map(({ id }) => id),
        ),
    },
  );
