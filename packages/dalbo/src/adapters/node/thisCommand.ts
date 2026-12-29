import { agentSchema, type CommandName, commandNameSchema, type HolderNaming } from "dalbo-facts";
import { type KnownProcesses, nodeHolderNotes } from "#src/adapters/node/kept/holderNotes.ts";
import type { Environment } from "#src/adapters/ports.ts";
import { timeOf } from "#src/recording/row.ts";
import type { ContextAsCommand } from "#src/recording/usage/lockTimings.contract.ts";

/** Who a process of dalbo's is, as each lock it has says (slice-033d1): its clanker, and the command it's at, one of a `dalbo cmd`'s lines at a time. */

/** What a lock is given to say it by, and what sets the command. */
export interface ThisCommand extends ContextAsCommand {
  readonly naming: HolderNaming;
}

/** The name of a run whose words named no command. */
const DALBO = commandNameSchema.parse("dalbo");

export const thisCommand = (
  processes: KnownProcesses,
  { clanker }: Pick<Environment, "clanker">,
): ThisCommand => {
  const named = agentSchema.nullable().catch(null).parse(clanker);
  // the one it's at is the last: a line of a `dalbo cmd` is run inside the `cmd`
  const names: CommandName[] = [];
  return {
    naming: {
      notesIn: nodeHolderNotes(processes),
      me: () => ({
        process: processes.pid,
        clanker: named,
        command: names.at(-1) ?? DALBO,
        since: timeOf(Date.now()),
      }),
    },
    asCommand: async (name, run) => {
      names.push(name ?? DALBO);
      try {
        return await run();
      } finally {
        names.pop();
      }
    },
  };
};
