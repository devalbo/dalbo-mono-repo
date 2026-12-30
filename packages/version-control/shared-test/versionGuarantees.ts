import { guaranteeNameSchema, guaranteeSchema, type Guarantees } from "dalbo-vitest-preset";
import { CONFLICTS } from "#shared-test/guarantees/conflicts.ts";
import { EVERY_PART } from "#shared-test/guarantees/everyPart.ts";
import { HISTORY } from "#shared-test/guarantees/history.ts";
import { MAKES } from "#shared-test/guarantees/makes.ts";
import { WORKING_FOLDER } from "#shared-test/guarantees/workingFolder.ts";

/**
 * What version control guarantees to whoever asks it (slice-066, Design 12), each with its words in full, what it leaves out, where it comes
 * from and who needs it: whatever system is behind the interface owes all of them. Each has a scenario in
 * `packages/version-control-git/tests/features/`, and `test-tags` says which has none. **What it comes from is git's words,** as the one there is.
 */
export const VERSION_GUARANTEES: Guarantees = new Map(
  Object.entries({ ...WORKING_FOLDER, ...HISTORY, ...CONFLICTS, ...MAKES, ...EVERY_PART }).map(
    ([name, row]) => [guaranteeNameSchema.parse(`versions/${name}`), guaranteeSchema.parse(row)],
  ),
);
