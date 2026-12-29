import { shownWords } from "dalbo-brands";
import type { StartsProgram } from "dalbo-version-control";
import { broughtBySchema, NothingBuiltError } from "dalbo-vitest-preset";
import { type Asks, gitAsks } from "./asks.ts";
import { meant, type StepWord } from "./words.ts";

/**
 * Each system that a row of a scenario names (slice-066, Design 12): git, by its package; and two that nobody has written for yet, each with the
 * backlog item that brings it, so that a row of theirs is let by while it fails for that alone (slice-041).
 */

type AsksOf = (starts: StartsProgram) => Asks;
/** Asking for it says that it isn't built. */
const waitsFor = (what: StepWord, broughtBy: StepWord) => (): Asks => {
  throw new NothingBuiltError({
    what: shownWords(what),
    broughtBy: broughtBySchema.parse(broughtBy),
  });
};

const SYSTEMS: ReadonlyMap<StepWord, AsksOf> = new Map<StepWord, AsksOf>([
  ["git", gitAsks],
  ["jujutsu", waitsFor("jujutsu's package", "item-404")],
  ["fossil", waitsFor("fossil's package", "item-405")],
]);
export const systemCalled = (name: StepWord): AsksOf => meant(SYSTEMS, name);
