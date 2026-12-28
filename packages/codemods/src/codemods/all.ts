import { internalExports } from "#src/codemods/marked/internalExports.ts";
import { idsThroughBuilders } from "#src/codemods/sweeps/ids/idsThroughBuilders.ts";
import { CONFIGS } from "./configs/list.ts";
import type { Codemod } from "./kit.ts";
import { MOVES } from "./moves/list.ts";
import { RENAMES } from "./renames/list.ts";
import { REPORTS } from "./report/list.ts";
import { SWEEPS } from "./sweeps.ts";

/** Every codemod the command runs, by name, in the order its usage lists them. */
const CODEMODS: readonly Codemod[] = [
  ...RENAMES,
  ...MOVES,
  internalExports,
  ...SWEEPS,
  idsThroughBuilders,
  ...CONFIGS,
  ...REPORTS,
];

export { CODEMODS };
