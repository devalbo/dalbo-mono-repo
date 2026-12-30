import { type JsonRoot, JSONL_FS } from "dalbo-facts";
import { jsonToMigrate } from "#src/adapters/node/migrating/storesToMigrate.ts";
import type { PagesKeeping } from "#src/facts/layout/keeping.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { nothing, type RanOver, ranOver } from "./ranOver.ts";

/** The JSON store brought up by itself, as a run of `facts migrate` brings it (slice-062h, Design 3). */

/** The JSON store at `root`; one with a line that can't be read is refused, nothing changed. */
export const logsBroughtUp = (
  store: PagesKeeping,
  root: JsonRoot,
  by: Rewriter,
): Promise<RanOver> =>
  ranOver(
    { ...jsonToMigrate(root, () => store), store: JSONL_FS },
    { before: [], kept: null, by },
    { keep: nothing, forget: nothing },
  );
