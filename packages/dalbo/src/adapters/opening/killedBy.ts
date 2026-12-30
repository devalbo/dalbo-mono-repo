import type { HolderNaming } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import { nodeKilledIn } from "#src/adapters/node/kept/killedLog.ts";
import { unfinishedNotes } from "#src/adapters/node/kept/unfinishedNotes.ts";
import type { Watching } from "#src/adapters/timings/watchedBy.ts";
import { dalboVersionOf } from "#src/recording/conditions.ts";
import { keepsNoLog, lookedFirst } from "#src/recording/trouble/killed/lookedFirst.ts";
import type { NotedBy } from "./writeNotes.ts";

/**
 * The log of killed commands, which dalbo this is, and the locks' notes, each looked at before it's written over (slice-062g, Design 10).
 * With a test's store none is kept but where it gives a limit, as with any report.
 */
export const killedBy = (
  naming: HolderNaming,
  { itself, env, processes }: Pick<Context, "itself" | "env" | "processes">,
  { inTest, limitMs }: Watching,
): NotedBy => {
  const version = () => dalboVersionOf({ itself, env });
  const logged = nodeKilledIn({
    naming,
    version,
    running: processes.running,
    notesIn: (folder) => unfinishedNotes(folder, nodeFileOps),
  });
  const killedIn = inTest && limitMs === null ? keepsNoLog : logged;
  return { version, killedIn, naming: lookedFirst(naming, killedIn) };
};
