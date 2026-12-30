import { type ShownWords, shownWords } from "dalbo-brands";
import { expect } from "vitest";
import { expanded } from "#tests/helpers/featureTexts.ts";
import { asShown } from "#tests/helpers/featureWords.ts";
import { storeWords } from "./setStore.ts";

/** The whole of an output, matched line for line (asShown); its last line's end is left off. */
export const expectShown = async (shown: ShownWords, said: ShownWords): Promise<void> => {
  const whole = shownWords(shown.replace(/\n$/u, ""));
  const inFull = await expanded(said, storeWords());
  const wanted = shownWords(inFull);
  expect(whole).toBe(asShown(wanted, whole));
};
