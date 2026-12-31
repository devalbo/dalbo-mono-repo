import { factId, filePathSchema, withIds } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { nodeContext } from "#src/adapters/node.ts";
import { succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { AUTHORS, usualRowsOf } from "./usualRows.ts";

/**
 * `node fillNow.ts <workspace> <rows>` (slice-033c, Design 15): a store `init` has made, filled as a repo's is. By a process of its own,
 * as Evolu keeps an author's database for as long as one lives (slice-031e). It says a line for each part kept.
 */

const [workspace = "", rows = ""] = process.argv.slice(2);
/** Kept a few thousand at a time, as one write of them all would hold them all in memory at once, in each store. */
const PART = 2500;

/** One author's rows, made and kept. */
const fillFor = async (author: (typeof AUTHORS)[number]): Promise<void> => {
  const facts = await usualRowsOf(author, Number(rows));
  const named = await withIds(facts, author, factId);
  const kept = [...named].map(([id, fact]) => ({ id, author, fact }));
  const filled = await withStore(
    nodeContext(process.env),
    filePathSchema.parse(workspace),
    { author, relay: NO_RELAY },
    async (store) => {
      const parts = Math.ceil(kept.length / PART);
      for (const at of Array.from({ length: parts }, (_, part) => part * PART)) {
        const part = kept.slice(at, at + PART);
        await store.keep(part);
        process.stdout.write(`${part.length} rows of ${author}'s\n`);
      }
      return succeeded(null);
    },
  );
  if (!filled.success) throw new Error(JSON.stringify(filled.error));
};

const fill = async (): Promise<never> => {
  for (const author of AUTHORS) await fillFor(author);
  // Evolu leaves a wait running after it's closed, which would hold the process for some seconds.
  process.exit();
};
await fill();
