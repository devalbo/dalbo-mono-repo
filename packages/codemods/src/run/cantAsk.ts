import { nonEmptyFreeText } from "dalbo-brands";
import type { Failed } from "dalbo-version-control";
import type { CodemodRefused } from "#src/codemod.contract.ts";

const SAID = nonEmptyFreeText("version control's own words");

/** A refusal by what version control couldn't say (slice-057o). */
export const cantAsk = ({ said }: Failed): CodemodRefused => ({
  refused: "cant-ask",
  said: SAID.parse(said),
});
