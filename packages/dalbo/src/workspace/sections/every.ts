import type { DeclaredSection } from "#src/workspace/config.contract.ts";
import { declared } from "#src/workspace/declared.ts";
import { BRANCH_NAMING } from "./branchNaming.ts";
import { FEATURE_FLAGS } from "./featureFlags.ts";
import { SLICE_START } from "./sliceStart.ts";

/** Every section there is: a setting is in `dalbo config`, and may be in the file, once its section is here. */
export const SECTIONS: readonly DeclaredSection[] = [
  declared(FEATURE_FLAGS),
  declared(BRANCH_NAMING),
  declared(SLICE_START),
];
