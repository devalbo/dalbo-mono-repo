import { nonEmptyFreeText } from "dalbo-brands";
import type { CodemodRefused } from "#src/codemod.contract.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What was asked couldn't be done as it's asked, and why: nothing was looked for, or saved. */
export type AskedWrongly = Extract<CodemodRefused, { readonly refused: "asked-wrongly" }>;

const becauseSchema = nonEmptyFreeText("what couldn't be read");

export const askedWrongly = (because: Text): AskedWrongly => ({
  refused: "asked-wrongly",
  because: becauseSchema.parse(because),
});
