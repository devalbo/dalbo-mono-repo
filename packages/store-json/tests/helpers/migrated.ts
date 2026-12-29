import { agentSchema, type DalboFacts } from "dalbo-facts";
import type { GoneRow, Rewriting, RowAsWritten } from "dalbo-store-interface";
import { keepingOver, type MemoryFileOps } from "#shared-test/index.ts";
import { madeUp } from "#tests/helpers/madeUp.ts";

/** A migration of the JSON store as `facts migrate` runs one: every row read as it was written, then what they become asked for. */

/** What a migration makes of some rows: those gone, and those written. */
export type Becoming = (
  rows: readonly RowAsWritten[],
) => Pick<Rewriting<DalboFacts>, "gone" | "rows">;

const RUNNER = agentSchema.parse("cl-ops1");

/** What's gone, once it's done; nothing's asked for where no row is old. */
export const migratedBy = async (
  memory: Pick<MemoryFileOps, "ops" | "files">,
  becoming: Becoming,
): Promise<readonly GoneRow[]> => {
  const store = keepingOver(memory, madeUp(), {});
  const before = await store.rowsAsWritten(new Map());
  const { gone, rows } = becoming(before);
  if (gone.length > 0) await store.rewritten({ runner: RUNNER, gone, rows });
  return gone;
};
