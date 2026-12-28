import { type Said, type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { LOCKS_ROW } from "#src/recording/usage/lockWords.contract.ts";
import { LOCK_SENTENCES } from "#tests/helpers/across/lockSentences.ts";

/** slice-033a's contract's words: each read into data, and said again the same. */
const said = <Data>(one: Said<Data>, words: Parameters<typeof one.read>[0]) => ({
  words,
  again: (): ShownWords => shownWords(one.say(one.read(words))),
});

const SAID = [
  said(LOCK_SENTENCES.older, "a store from before slice-033a holding slice-001"),
  said(LOCK_SENTENCES.listed, "it lists sliks tx on the folder lock"),
  said(LOCK_SENTENCES.listedAlone, "it lists slice add on the sqlite lock alone"),
  said(LOCK_SENTENCES.notListed, "it lists no lock for slices"),
  said(
    LOCK_SENTENCES.refused,
    "sliks tx's folder line has 1 refused, and a wait of at least 200 ms",
  ),
  said(LOCK_SENTENCES.asBefore, "slice add's sqlite line is as it was before"),
  said(LOCK_SENTENCES.noHold, "slice add's sqlite line has no hold"),
  said(LOCK_SENTENCES.timed, "the timings have folder lock wait"),
  said(LOCK_SENTENCES.kept, "the stores hold slice add's lock measures"),
  said(LOCKS_ROW, "sliks tx  folder  12  1  3 ms  2140 ms  61 ms  -"),
];

describe("slice-033a's words", () => {
  it.each(SAID)("$words", ({ words, again }) => {
    // Act, Assert
    expect(again()).toBe(words);
  });

  it.each(SAID)("$words: taken by one step at most", ({ words }) => {
    // Act
    const takes = Object.values(LOCK_SENTENCES).filter(({ pattern }) => pattern.test(words));

    // Assert
    expect(takes.length).toBeLessThanOrEqual(1);
  });
});
