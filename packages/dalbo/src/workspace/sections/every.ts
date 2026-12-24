import type { DeclaredSection } from "../config.contract.ts";
import { declared } from "../declared.ts";
import { BRANCH_NAMING } from "./branchNaming.ts";
import { FEATURE_FLAGS } from "./featureFlags.ts";

/** Every section there is: a setting is in `dalbo config`, and may be in the file, once its section is here. */
export const EVERY_SECTION: readonly DeclaredSection[] = [
  declared(FEATURE_FLAGS),
  declared(BRANCH_NAMING),
];
