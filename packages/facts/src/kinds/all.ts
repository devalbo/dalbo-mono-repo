import { CANDIDATE_KINDS } from "./candidates.ts";
import { COMMANDS_RUN_KINDS } from "./commandsRun.ts";
import { MERGE_KINDS } from "./merges.ts";
import { NAME_KINDS } from "./names.ts";
import { PLANS_AND_WORK_KINDS } from "./plansAndWork.ts";
import { RUN_KINDS } from "./runs.ts";
import { SAID_ABOUT_ROWS_KINDS } from "./saidAboutRows.ts";
import { SLICE_KINDS } from "./slices.ts";
import { SLIK_KINDS } from "./sliks.ts";

/**
 * The 36 kinds of row (slice-003a2a, Design 1), each a strict object of its fields, by page: the one
 * list the stores' tables, the CSV columns, `RowKind` and the JSON Schemas come from. Not yet what
 * dalbo opens: part 5 makes it `FACTS`.
 */
export const KINDS = {
  ...SLICE_KINDS,
  ...PLANS_AND_WORK_KINDS,
  ...MERGE_KINDS,
  ...SAID_ABOUT_ROWS_KINDS,
  ...CANDIDATE_KINDS,
  ...RUN_KINDS,
  ...SLIK_KINDS,
  ...COMMANDS_RUN_KINDS,
  ...NAME_KINDS,
} as const;
export type Kinds = typeof KINDS;
